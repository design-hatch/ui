"use client";

import { ArrowDownToLine, FileX, X } from "lucide-react";
import {
  type ClipboardEvent,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import {
  cx,
  focusOuter,
  type IconComponent,
  isComposing,
  layer,
  layerHover,
  lockedFill,
  thinScroll,
} from "@/components/ui/lib";
import { focusFieldInput } from "@/components/ui/parts/field-box";
import { iconOfFile } from "@/components/ui/parts/file-icon";
import type { FileRules } from "@/components/ui/parts/file-rules";
import { breaksLine, pastesFiles, tallest } from "@/components/ui/parts/message-text";
import type { FileDrag } from "@/components/ui/parts/drop-zones";
import { useFilesDrop } from "@/components/ui/parts/use-files-drop";
import { usePopupContainer } from "@/components/ui/platform";

/** 已经加上、还没发出去的一个文件 */
export type MessageAttachment = {
  key: string;
  name: string;
  /** 写好的大小，例如“2.4 MB” */
  size?: string;
  /** 图片传它的地址，画成缩略图。别的画成图标加名称 */
  image?: string;
  /** 不按后缀选图标时传 */
  icon?: IconComponent;
};

/** 正在回复哪一条 */
export type MessageReply = {
  name: string;
  /** 那条的文字，只显示一行 */
  text: string;
  onCancel: () => void;
};

export type MessageInputProps = Omit<
  ComponentProps<"textarea">,
  "value" | "defaultValue" | "onChange" | "className" | "style" | "rows" | "readOnly" | "children"
> & {
  value: string;
  onValueChange: (value: string) => void;
  /**
   * 按回车或点“发送”，拿到的文字已经去掉首尾的空白。发出去以后清空，光标还在里面。
   * 返回 Promise 时等它成功才清空；失败了字还在，“回车发送”换成错误文字。
   * 附件和正在回复谁由页面记着，发成功以后自己去掉
   */
  onSend: (text: string) => unknown;
  /**
   * 能切换会话时要传：这个会话有没有一条正在发。切走以后这一个输入栏就没了，等不到结果，
   * 所以三样都由页面按会话记：正在发，发成功以后清空那个会话的草稿，没发出去的原因写进它的 error。
   * 不传的话，切走再回来看不出还在发，会重复发
   */
  sending?: boolean;
  /** 左下角的几个 size="sm" 的 IconButton，例如文件、图片、表情、提到 */
  tools?: ReactNode;
  /** 粘贴或拖进来的文件，不能收的已经去掉，原因写在“回车发送”的位置。不传就不收 */
  onFiles?: (files: File[]) => void;
  /** 收哪些格式、单个多大。不写就都收 */
  fileRules?: FileRules;
  /** 拖到哪里能放：self 是输入栏上，window 是整个窗口 */
  dropScope?: "self" | "window";
  /** 写在文字上面，有附件时没有字也能发 */
  attachments?: readonly MessageAttachment[];
  onRemoveAttachment?: (key: string) => void;
  /** 写在最上面 */
  replying?: MessageReply;
  /** 没发出去的原因，写在“回车发送”的位置，例如“文件太大，最多 100 MB” */
  error?: ReactNode;
  /** 不能再发消息。原因写在 placeholder 里 */
  disabled?: boolean;
  /** 不是聊天时换掉右下角的两处字，例如快速输入写“回车保存”和“保存” */
  hint?: string;
  sendLabel?: string;
  /** 只用来排布 */
  className?: string;
};

/**
 * 消息输入栏 MessageInput：固定在聊天区底部的一张白卡，跟着内容变高，最高到窗口的三分之一。
 * 回车发送，Shift 加回车换行，正在回复时按 Esc 取消回复。能切换会话的，草稿、正在发、
 * 没发出去的原因都按会话分开记，换会话时换一个 key：
 * <MessageInput key={id} value={chat.draft} sending={chat.sending} error={chat.error} … />
 */
export function MessageInput({
  value,
  onValueChange,
  onSend,
  sending = false,
  tools,
  onFiles,
  fileRules,
  dropScope = "self",
  attachments = [],
  onRemoveAttachment,
  replying,
  error,
  disabled = false,
  placeholder = "写点什么…",
  hint = "回车发送",
  sendLabel = "发送",
  "aria-label": label = "消息",
  className,
  ref,
  onKeyDown,
  onPaste,
  ...rest
}: MessageInputProps) {
  const card = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  useImperativeHandle(ref, () => input.current as HTMLTextAreaElement, []);
  useGrowth(card, input);

  const latest = useRef({ value, onValueChange });
  useEffect(() => {
    latest.current = { value, onValueChange };
  });
  const [state, setState] = useState<"idle" | "sending" | "failed">("idle");
  const busy = useRef(false);
  const waiting = sending || state === "sending";
  /** 还在页面上。切到别的会话以后，草稿就不归这一个管了 */
  const alive = useRef(false);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  /** 没有收下的文件是为什么 */
  const [refused, setRefused] = useState("");
  const { drag, take } = useFilesDrop(card, {
    ...fileRules,
    scope: dropScope,
    disabled: disabled || !onFiles || waiting,
    onSelect: (files) => {
      setRefused("");
      onFiles?.(files);
      input.current?.focus();
    },
    // 有几个收下、几个没收时，这句在 onSelect 之后，不会被清掉
    onReject: (_, { title, reason }) => setRefused(`${title}：${reason}`),
  });
  const ready = !disabled && (attachments.length > 0 || value.trim() !== "");

  const send = async () => {
    // 连按两次回车时，第二下还没来得及重新画，要靠 ref 拦
    if (!ready || busy.current || sending) return;
    input.current?.focus();
    const clear = () => {
      // 等的时候外面换了内容，就不是刚发出去的那段了
      if (alive.current && latest.current.value === value) latest.current.onValueChange("");
    };
    busy.current = true;
    // 上一次没收下的文件已经看过了，不能盖住这一次的结果
    setRefused("");
    try {
      const result = onSend(value.trim());
      if (result instanceof Promise) {
        setState("sending");
        await result;
      }
      clear();
      setState("idle");
    } catch (reason) {
      // 界面上只说没发出去，是什么错留在控制台里
      console.error(reason);
      setState("failed");
    } finally {
      busy.current = false;
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (isComposing(event)) return;
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (event.key === "Escape" && replying && !waiting) {
      event.preventDefault();
      // 只取消回复，外面的对话框、面板不跟着关
      event.stopPropagation();
      replying.onCancel();
      return;
    }
    if (event.key !== "Enter" || breaksLine(event)) return;
    event.preventDefault();
    if (!event.repeat) void send();
  };

  const handlePaste = (event: ClipboardEvent<HTMLTextAreaElement>) => {
    onPaste?.(event);
    if (event.defaultPrevented || !onFiles || waiting) return;
    const { files, items, types } = event.clipboardData;
    const text = event.clipboardData.getData("text/plain");
    if (!pastesFiles({ files: files.length, types, text })) return;
    event.preventDefault();
    take([...files], foldersIn(items));
  };

  /** 点完会消失的按钮用：焦点回到文字里，接着写 */
  const andWrite = (run: () => void) => () => {
    run();
    input.current?.focus();
  };

  // 没收下的文件每次发送都会清掉，还在就是最新的
  const problem = refused || error || (state === "failed" && "没有发出去，请再试一次");
  return (
    <div
      ref={card}
      onMouseDown={focusFieldInput}
      className={cx(
        "relative flex w-full min-w-0 flex-col gap-2 rounded-ui-xl py-3 pr-3 pl-4 forced-colors:border",
        disabled
          ? "bg-ui-bg-disabled"
          : cx(
              "cursor-text bg-ui-bg-surface shadow-ui-sm",
              lockedFill,
              "has-[textarea:focus]:outline-2 has-[textarea:focus]:-outline-offset-2 has-[textarea:focus]:outline-ui-border-focus",
            ),
        className,
      )}
    >
      {replying && (
        <Reply
          {...replying}
          disabled={disabled || waiting}
          onCancel={andWrite(replying.onCancel)}
        />
      )}
      {attachments.length > 0 && (
        <fieldset
          disabled={disabled || waiting}
          aria-label="附件"
          className={cx(
            // 移除按钮伸出去 6，留在滚动的范围里才不会被裁掉
            "relative -mt-0.5 -mr-1.5 flex max-h-29 min-w-0 shrink-0 flex-wrap items-center gap-3 overflow-y-auto pt-1.5 pr-1.5",
            thinScroll,
          )}
        >
          {attachments.map((file) => (
            <Attachment
              key={file.key}
              file={file}
              onRemove={onRemoveAttachment && andWrite(() => onRemoveAttachment(file.key))}
            />
          ))}
        </fieldset>
      )}
      <textarea
        {...rest}
        ref={input}
        value={value}
        onChange={(event) => {
          setState("idle");
          setRefused("");
          onValueChange(event.target.value);
        }}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        rows={1}
        disabled={disabled}
        // 正在发的时候不能改，不然发出去的和框里的对不上
        readOnly={waiting}
        placeholder={placeholder}
        aria-label={label}
        className={cx(
          "field-sizing-content min-h-10 w-full shrink-0 resize-none overscroll-contain bg-transparent py-1 text-ui-sm wrap-anywhere text-ui-text-primary caret-ui-border-focus outline-none placeholder:text-ui-text-tertiary disabled:text-ui-text-disabled disabled:placeholder:text-ui-text-disabled",
          thinScroll,
        )}
      />
      <div className="flex shrink-0 items-center gap-2">
        {tools && (
          // 正在发时也点不动：表情、提到会改正在发的那段字
          <fieldset disabled={disabled || waiting} className="flex min-w-0 shrink-0 gap-0.5">
            {tools}
          </fieldset>
        )}
        <div
          aria-live="polite"
          className={cx(
            "ml-auto min-w-0 text-right text-ui-xs",
            problem
              ? "wrap-anywhere text-ui-error-text"
              : cx(
                  "truncate",
                  disabled
                    ? "text-ui-text-disabled"
                    : "text-ui-text-tertiary in-[fieldset:disabled]:text-ui-text-disabled",
                ),
          )}
        >
          {problem || hint}
        </div>
        <Button size="sm" disabled={!ready} loading={waiting} onClick={() => void send()}>
          {sendLabel}
        </Button>
      </div>
      {drag && <DropLook {...drag} />}
    </div>
  );
}

/** 粘贴的里面哪些是文件夹，它们在 files 里看起来也是一个文件 */
const foldersIn = (items: DataTransferItemList) =>
  new Set(
    Array.from(items, (item) => item.webkitGetAsEntry())
      .filter((entry) => entry?.isDirectory)
      .map((entry) => entry?.name ?? ""),
  );

/** 文件拖到上面时盖住整块，已经写的字还在下面 */
const DropLook = ({ count, problem }: FileDrag) => (
  <div
    aria-hidden
    className={cx(
      "pointer-events-none absolute inset-0 z-1 flex flex-col items-center justify-center gap-2 rounded-ui-xl border-2 border-dashed px-4 text-center text-ui-sm font-medium",
      problem
        ? "border-ui-error-text bg-ui-error-subtle text-ui-error-text"
        : "border-ui-border-selected bg-ui-brand-subtle text-ui-brand-text",
    )}
  >
    {problem ? <FileX size={24} /> : <ArrowDownToLine size={24} />}
    {problem?.title ?? (count ? `松开即可添加 ${count} 个文件` : "松开即可添加")}
  </div>
);

function Reply({ name, text, onCancel, disabled }: MessageReply & { disabled: boolean }) {
  return (
    <div className="flex min-w-0 shrink-0 items-center gap-2 rounded-ui-md bg-ui-bg-sunken py-1.5 pr-1 pl-2 text-ui-xs text-ui-text-secondary">
      <span className="shrink-0 self-stretch rounded-ui-full border-l-2 border-ui-border-strong" />
      <div className="flex min-w-0 flex-1 cursor-default flex-col">
        <span className="truncate font-medium">回复 {name}</span>
        <span className="truncate">{text}</span>
      </div>
      <IconButton
        icon={X}
        label="取消回复"
        size="sm"
        tooltip="top"
        disabled={disabled}
        onClick={onCancel}
      />
    </div>
  );
}

function Attachment({ file, onRemove }: { file: MessageAttachment; onRemove?: () => void }) {
  const { name, size, image, icon: Icon = iconOfFile(name) } = file;
  // 图打不开时，和别的文件一样画成图标加名称
  const [broken, setBroken] = useState<string>();
  if (image !== undefined && image !== broken)
    return (
      <div className="relative size-12 shrink-0" title={name}>
        <img
          src={image}
          alt={name}
          onError={() => setBroken(image)}
          className="size-full rounded-ui-md bg-ui-bg-sunken object-cover"
        />
        {onRemove && (
          <button
            type="button"
            aria-label={`移除 ${name}`}
            onClick={onRemove}
            className={cx(
              "absolute! -top-1.5 -right-1.5 flex size-5 cursor-default items-center justify-center rounded-ui-full bg-ui-bg-raised text-ui-text-secondary shadow-ui-sm disabled:text-ui-text-disabled forced-colors:border",
              layer,
              layerHover,
              focusOuter,
            )}
          >
            <X size={12} />
          </button>
        )}
      </div>
    );
  return (
    <div className="flex h-12 max-w-60 min-w-0 cursor-default items-center gap-2 rounded-ui-md bg-ui-bg-sunken pr-1 pl-2">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-ui-md bg-ui-bg-surface text-ui-brand-text">
        <Icon size={16} />
      </span>
      <div className={cx("flex min-w-0 flex-col", !onRemove && "pr-2")} title={name}>
        <span className="truncate text-ui-xs font-medium text-ui-text-primary">{name}</span>
        {size && <span className="truncate text-ui-xs text-ui-text-secondary">{size}</span>}
      </div>
      {onRemove && (
        <IconButton icon={X} label={`移除 ${name}`} tooltip={false} size="sm" onClick={onRemove} />
      )}
    </div>
  );
}

const GROWS = typeof CSS !== "undefined" && CSS.supports("field-sizing", "content");

/**
 * 整张卡片跟着内容变高，最高到窗口的三分之一，再多在输入框里滚。
 * 上面的回复和附件很高时，也给文字留两行
 */
function useGrowth(
  card: RefObject<HTMLElement | null>,
  input: RefObject<HTMLTextAreaElement | null>,
) {
  const container = usePopupContainer();
  const fit = useRef(() => {});
  // 每次画完都量：字、附件、回复都会让高度变
  useLayoutEffect(() => {
    fit.current = () => {
      const [box, element] = [card.current, input.current];
      if (!box || !element) return;
      const around = box.offsetHeight - element.offsetHeight;
      const most = tallest(container?.current?.clientHeight ?? window.innerHeight);
      element.style.maxHeight = `${Math.max(40, most - around)}px`;
      if (GROWS) return;
      // 旧的 WebKit 不会自己变高
      const { scrollTop } = element;
      element.style.height = "0";
      element.style.height = `${element.scrollHeight}px`;
      element.scrollTop = scrollTop;
    };
    fit.current();
  });
  useEffect(() => {
    const again = () => fit.current();
    window.addEventListener("resize", again);
    const observer = new ResizeObserver(again);
    if (container?.current) observer.observe(container.current);
    return () => {
      window.removeEventListener("resize", again);
      observer.disconnect();
    };
  }, [container]);
}
