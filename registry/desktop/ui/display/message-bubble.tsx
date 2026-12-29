"use client";

import { FileText, ImageOff } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { ActionTarget, stretched } from "@/components/ui/action-target";
import { Avatar } from "@/components/ui/avatar";
import { useFocusKeep } from "@/components/ui/focus-return";
import { cx, focusOuter, type IconComponent, layer } from "@/components/ui/lib";
import { Spinner } from "@/components/ui/spinner";
import { StatusIcon } from "@/components/ui/status-icon";

/** 一个文件 */
export type MessageFile = {
  name: string;
  /** 写好的大小，例如“2.4 MB”，正在传时写“1.1 / 2.4 MB” */
  size?: string;
  icon?: IconComponent;
};

export type MessageImage = {
  src: string;
  /** 图里是什么，给读屏念 */
  alt: string;
};

/** 回复的是哪一条 */
export type MessageQuote = {
  /** 那条是谁发的 */
  name: string;
  /** 那条的文字，只显示一行 */
  text: string;
  /** 点了回到那条消息 */
  onOpen?: () => void;
};

type None<Key extends string> = { [K in Key]?: undefined };

/** 三种内容选一种，文字可以带引用。点文件、点图片用 onOpen 接，一般是打开它 */
type Content =
  | ({ children: ReactNode; quote?: MessageQuote } & None<"file" | "image" | "onOpen">)
  | ({ file: MessageFile; onOpen?: () => void } & None<"children" | "quote" | "image">)
  | ({ image: MessageImage; onOpen?: () => void } & None<"children" | "quote" | "file">);

type Common = {
  /** 悬停或键盘停到时出现在气泡旁边，放两三个 size="sm" 的 IconButton */
  actions?: ReactNode;
  /** 只用来排布。同一人连续发的间隔 4，不同人之间间隔 16，由外面的列表写 */
  className?: string;
};

type OtherMessage = Common & {
  from: "other";
  name: string;
  avatar?: string;
  time?: string;
  /** 同一人连续发的第二条起传：不重复头像和名称，气泡还对得齐 */
  following?: boolean;
} & (
    | (Content & { typing?: false })
    /** typing 是对方正在写，还没有内容，也不写时间 */
    | ({ typing: true } & None<"children" | "quote" | "file" | "image" | "onOpen">)
  );

type SelfMessage = Common & {
  from: "self";
  state?: "sent" | "sending" | "failed";
  /** 气泡下面的一行：发出去以后写时间和看没看过，例如“14:30 已读”；没发出去时写原因，默认是“发送失败，点图标重试” */
  status?: ReactNode;
  /** 没发出去时再发一次，图标和下面那行字都能点。连点两下只算一次；返回 Promise 时，等它有了结果才能再点 */
  onRetry?: () => unknown;
} & Content;

export type MessageBubbleProps = OtherMessage | SelfMessage;

/** 消息气泡 MessageBubble：直接放在窗口底色上，对方在左，自己在右。最宽是聊天区的六成 */
export function MessageBubble(props: MessageBubbleProps) {
  return props.from === "self" ? <SelfBubble {...props} /> : <OtherBubble {...props} />;
}

function OtherBubble({
  name,
  avatar,
  time,
  following = false,
  typing,
  actions,
  className,
  ...content
}: OtherMessage) {
  return (
    <div className={cx("group/message @container w-full min-w-0", className)}>
      <div className="flex gap-2">
        {following ? (
          <span className="w-8 shrink-0" />
        ) : (
          <Avatar name={name} src={avatar} tone="surface" />
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          {following ? (
            <span className="sr-only">{name}</span>
          ) : (
            <div className="flex min-w-0 items-center gap-2 text-ui-xs">
              <span className="min-w-0 truncate font-medium text-ui-text-secondary">{name}</span>
              {time && !typing && (
                <span className="shrink-0 font-ui-number text-ui-text-tertiary">{time}</span>
              )}
            </div>
          )}
          <div className="flex items-center gap-1">
            {typing ? (
              <div className={cx(bubble, OTHER, textPad, "text-ui-sm text-ui-text-secondary")}>
                正在输入…
              </div>
            ) : (
              <Bubble {...(content as Content)} />
            )}
            {actions && <Actions>{actions}</Actions>}
          </div>
        </div>
      </div>
    </div>
  );
}

function SelfBubble({
  state = "sent",
  status,
  onRetry,
  actions,
  className,
  from: _from,
  ...content
}: SelfMessage) {
  const box = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  // 点了重试，图标会换成转圈：焦点留在这条消息上
  const focus = useFocusKeep(box, () => body.current);
  const failed = state === "failed";
  const retry = useOnce(onRetry, state);
  // 打开旧会话时早就失败的不打断读屏，在眼前失败的才报
  const [seen, setSeen] = useState(!failed);
  if (!failed && !seen) setSeen(true);
  const text =
    status ??
    (failed ? (onRetry ? "发送失败，点图标重试" : "发送失败") : state === "sending" && "发送中");
  return (
    <div ref={box} {...focus} className={cx("group/message @container w-full min-w-0", className)}>
      <div className="flex flex-col items-end gap-1">
        <span className="sr-only">我</span>
        <div className="flex max-w-full items-center gap-2">
          {actions && <Actions>{actions}</Actions>}
          {state === "sending" && <Spinner tone="neutral" size={16} />}
          {failed &&
            (onRetry ? (
              <button
                type="button"
                aria-label="重新发送"
                onClick={retry}
                className={cx(
                  // 图标 16，点按的范围往外扩 4
                  "relative shrink-0 cursor-default rounded-ui-full before:absolute before:-inset-1",
                  focusOuter,
                )}
              >
                <StatusIcon tone="error" size={16} />
              </button>
            ) : (
              <StatusIcon tone="error" size={16} />
            ))}
          <div
            ref={body}
            tabIndex={-1}
            className={cx("flex min-w-0 justify-end rounded-ui-lg", focusOuter)}
          >
            <Bubble self {...(content as Content)} />
          </div>
        </div>
        {text && (
          <div
            role={failed && seen ? "alert" : undefined}
            // 键盘和读屏用图标那个按钮，这行字只是多一块能点的地方
            onClick={failed ? retry : undefined}
            className={cx(
              "max-w-[60cqi] cursor-default text-right text-ui-xs wrap-anywhere",
              failed ? "text-ui-error-text" : "text-ui-text-tertiary",
            )}
          >
            {text}
          </div>
        )}
      </div>
    </div>
  );
}

/** 双击时第二下不算：页面常常要等一下才换成“发送中”，这时按钮还在 */
function useOnce(run: (() => unknown) | undefined, state: string) {
  const busy = useRef(false);
  useEffect(() => {
    busy.current = false;
  }, [state]);
  return () => {
    if (!run || busy.current) return;
    const free = () => {
      busy.current = false;
    };
    const result = run();
    busy.current = true;
    if (result instanceof Promise) void result.finally(free);
    else setTimeout(free, 500);
  };
}

const bubble = "min-w-0 max-w-[60cqi] rounded-ui-lg forced-colors:border";
const textPad = "px-3 py-2";

/** 对方的：白底加小影子，左上角小 */
const OTHER = "rounded-tl-ui-sm bg-ui-bg-surface shadow-ui-sm";
/** 自己的：实心品牌底，右上角小。选中的文字和链接在实心底上另配颜色，不然看不见 */
const SELF = cx(
  "rounded-tr-ui-sm bg-ui-brand-solid text-ui-brand-on-solid",
  "selection:bg-ui-brand-on-solid selection:text-ui-brand-solid",
  "[&_a]:text-ui-brand-on-solid! [&_a]:underline [&_a]:focus-visible:outline-ui-brand-on-solid!",
);

function Bubble({
  self = false,
  children,
  quote,
  file,
  image,
  onOpen,
}: Content & { self?: boolean }) {
  if (image) return <Picture key={image.src} {...image} onOpen={onOpen} />;
  const look = cx(bubble, self ? SELF : cx(OTHER, "text-ui-text-primary"));
  if (!file)
    return (
      <div className={cx(look, textPad, "flex flex-col gap-1.5 text-ui-sm")}>
        {quote && <Quote {...quote} self={self} />}
        <div className="cursor-auto wrap-anywhere whitespace-pre-wrap select-text">{children}</div>
      </div>
    );
  const { name, size, icon: Icon = FileText } = file;
  return (
    <div
      className={cx(
        look,
        "relative flex items-center gap-3 py-2 pr-3 pl-2",
        onOpen && cx(layer, "hover:after:bg-ui-bg-hover active:after:bg-ui-bg-pressed"),
      )}
    >
      <span
        className={cx(
          "flex size-8 shrink-0 items-center justify-center rounded-ui-md",
          self ? "bg-ui-brand-on-solid text-ui-brand-solid" : "bg-ui-bg-page text-ui-brand-text",
        )}
      >
        <Icon size={16} />
      </span>
      <div className="flex min-w-0 flex-col items-start">
        <ActionTarget
          onClick={onOpen}
          className={cx(
            "text-ui-sm font-medium wrap-anywhere",
            onOpen && cx(stretched, "cursor-default after:rounded-ui-lg"),
          )}
        >
          {name}
        </ActionTarget>
        {size && (
          <span className={cx("text-ui-xs", !self && "text-ui-text-secondary")}>{size}</span>
        )}
      </div>
    </div>
  );
}

/** 写在文字上面的引用，名称和原文各占一行 */
const Quote = ({ name, text, onOpen, self }: MessageQuote & { self: boolean }) => (
  <div className={cx("relative flex min-w-0 gap-2 text-ui-xs", !self && "text-ui-text-secondary")}>
    <span
      className={cx(
        "shrink-0 rounded-ui-full border-l-2",
        self ? "border-ui-brand-on-solid opacity-60" : "border-ui-border-strong",
      )}
    />
    <ActionTarget
      onClick={onOpen}
      className={cx(
        "flex min-w-0 flex-col",
        onOpen && cx(stretched, "cursor-default after:rounded-ui-sm"),
        // 实心底上品牌色的描边看不见
        self && "focus-visible:after:outline-ui-brand-on-solid!",
      )}
    >
      <span className="sr-only">{onOpen ? "回到引用的消息" : "引用"}</span>
      <span className="truncate font-medium">{name}</span>
      <span className="truncate">{text}</span>
    </ActionTarget>
  </div>
);

/** 图片：没加载出来时位置留着，能重新加载 */
function Picture({ src, alt, onOpen }: MessageImage & { onOpen?: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const [tries, setTries] = useState(0);
  // 点了“重新加载”，它会消失：焦点留在图片上
  const focus = useFocusKeep(box, () => box.current?.querySelector("button") ?? box.current);
  return (
    <div
      ref={box}
      {...focus}
      tabIndex={-1}
      className={cx(
        "relative aspect-[5/3] w-50 max-w-[60cqi] rounded-ui-lg bg-ui-bg-sunken",
        failed && "forced-colors:border",
        focusOuter,
      )}
    >
      {failed ? (
        <div
          // 点了“重新加载”还是不行才报，打开旧会话时不连着念
          role={tries > 0 ? "alert" : undefined}
          className="flex size-full flex-col items-center justify-center gap-1 text-ui-xs text-ui-text-secondary"
        >
          <ImageOff size={20} />
          <span className="sr-only">{alt}</span>
          <span>图片没加载出来</span>
          <button
            type="button"
            onClick={() => {
              setFailed(false);
              setTries(tries + 1);
            }}
            className={cx(
              "cursor-default rounded-ui-sm font-medium text-ui-brand-text hover:underline",
              focusOuter,
            )}
          >
            重新加载
          </button>
        </div>
      ) : (
        <>
          <img
            key={tries}
            src={src}
            alt={onOpen ? "" : alt}
            onError={() => setFailed(true)}
            className="size-full rounded-[inherit] object-cover"
          />
          {onOpen && (
            <button
              type="button"
              aria-label={`打开图片：${alt}`}
              onClick={onOpen}
              className={cx("absolute inset-0 cursor-default rounded-[inherit]", focusOuter)}
            />
          )}
        </>
      )}
    </div>
  );
}

/** 位置一直留着，只是看不见，出现时气泡不会挪动 */
const Actions = ({ children }: { children: ReactNode }) => (
  <div
    className={cx(
      "flex shrink-0 gap-0.5 opacity-0 transition-opacity duration-ui-fast",
      "group-hover/message:opacity-100 group-has-focus-visible/message:opacity-100 has-data-popup-open:opacity-100",
      // 触屏没有悬停，一直露着
      "[@media(hover:none)]:opacity-100",
    )}
  >
    {children}
  </div>
);
