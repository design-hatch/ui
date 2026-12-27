"use client";

import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import {
  Children,
  type KeyboardEvent,
  memo,
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { ActionRow } from "@/components/ui/action-row";
import { Button } from "@/components/ui/button";
import { cx, isComposing, noDrag, thinScroll } from "@/components/ui/lib";
import { hasOpenModal, useDialogFocus } from "@/components/ui/parts/dialog-focus";
import { backdrop, modalMark } from "@/components/ui/parts/floating";
import { backdropMotion, centerMotion } from "@/components/ui/parts/transitions";
import { usePlatform, usePopupContainer } from "@/components/ui/platform";
import { StatusIcon, type StatusTone } from "@/components/ui/status-icon";

/** 没成功时返回原因，写在按钮上面；原因自己另外写了的，返回 false。两种都留着对话框让人再试 */
export type DialogResult = void | boolean | string;

export type DialogAction = {
  /** 写清动作，例如“移到归档”，不写“是”“确定” */
  label: string;
  /**
   * 点了就关。返回 Promise 时等它完成再关，中间关不掉。
   * 填写的内容从 data 里按输入框的 name 取，例如 data.get("name")
   */
  onClick?: (data: FormData) => DialogResult | Promise<DialogResult>;
  disabled?: boolean;
};

export type DialogProps = {
  open: boolean;
  /** 点任何一个按钮、按 Esc 时传 false。不管怎么关都要做的事写在这里 */
  onOpenChange: (open: boolean) => void;
  /** 直接写要做的事，例如“永久删除 3 个文件？” */
  title: string;
  /** 写清后果 */
  description?: ReactNode;
  /** 标题前面的图标。危险操作不传也有 */
  tone?: StatusTone;
  /** 不能恢复的操作：主要按钮变红，焦点先放在“取消”上，回车等于取消 */
  danger?: boolean;
  primary: DialogAction;
  /** 不传就是“取消”，只有一个按钮时传 null。按 Esc 只是关掉，不会执行它的 onClick */
  cancel?: DialogAction | null;
  /** 第二种选择，例如“不保存” */
  other?: DialogAction;
  /** 宽 440，放列表、对比时用。平时宽 400 */
  wide?: boolean;
  /** 关掉时，打开它的地方可能已经没了时用（例如删掉的那一行）：返回焦点放到哪里。不传就放到它后面的那一个上 */
  focusAfterClose?: () => HTMLElement | null | undefined;
  /** 关好了：动画放完，焦点也还回去了 */
  onClosed?: () => void;
  /** 输入框、没保存的文件这类内容。太长时在中间滚动，按钮一直看得到。在输入框里按回车就是主要按钮 */
  children?: ReactNode;
};

type Which = "primary" | "cancel" | "other";

const FIELDS =
  "input:not([type=hidden],[aria-hidden=true]):enabled, textarea:enabled:not([aria-hidden=true]), [role=combobox]:not([aria-disabled=true],:disabled)";
const CANCEL: DialogAction = { label: "取消" };
const FAILED = "没有完成，请重试";

/**
 * 对话框 Dialog：只在必须马上决定时用。打开时焦点进第一个输入框，没有就在主要按钮上，危险操作在“取消”上；
 * 关掉后回到打开它的地方。点遮罩不关。只是先问一句的，用下面的 confirm()
 */
export function Dialog(props: DialogProps) {
  const { open, onOpenChange, danger = false, wide = false, focusAfterClose, onClosed } = props;
  const popup = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState<Which | null>(null);
  const [reason, setReason] = useState("");
  const restoreFocus = useDialogFocus(popup, open);

  /** 点按时要看最新的，不看画出来的那一次：正在关的时候内容不再更新，按钮却还在 */
  const live = useRef({ props, busy: false, round: 0 });
  useLayoutEffect(() => {
    live.current.props = props;
  });
  // 关掉或整个拿掉就换下一次，之前没完成的提交作废，不会动到后来打开的
  useLayoutEffect(() => {
    if (!open) return;
    const { current } = live;
    return () => {
      current.round += 1;
      current.busy = false;
      setBusy(null);
      setReason("");
    };
  }, [open]);

  const run = async (which: Which) => {
    const { current } = live;
    const { cancel = CANCEL, ...rest } = current.props;
    const action = { ...rest, cancel }[which];
    if (!action || action.disabled || !rest.open || current.busy) return;
    const mine = current.round;
    current.busy = true;
    setReason("");
    let result: DialogResult;
    try {
      const pending = action.onClick?.(new FormData(form.current ?? undefined));
      if (pending instanceof Promise) setBusy(which);
      result = await pending;
    } catch (error) {
      // 照样当成程序出错上报，只是不让对话框停在加载
      reportError(error);
      result = FAILED;
    }
    if (mine !== current.round) return;
    current.busy = false;
    setBusy(null);
    if (typeof result === "string") setReason(result);
    else if (result !== false) current.props.onOpenChange(false);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Enter" || isComposing(event)) return;
    // 按住回车打开的，不能接着把主要按钮也按了
    if (event.repeat && !(event.target instanceof HTMLTextAreaElement)) event.preventDefault();
    // 点了一下空白处，焦点在整个框上：回车照样有用
    else if (event.target === event.currentTarget)
      if (!danger) void run("primary");
      else if (!live.current.busy) onOpenChange(false);
  };

  return (
    <BaseDialog.Root
      open={open}
      disablePointerDismissal
      onOpenChange={(next, { event }) => {
        // 按住 Esc 只关一层
        if (live.current.busy || (event instanceof globalThis.KeyboardEvent && event.repeat))
          return;
        onOpenChange(next);
      }}
      onOpenChangeComplete={(now) => {
        // 焦点在拿掉对话框时才还回去，再等一拍
        if (!now)
          setTimeout(() => {
            restoreFocus();
            onClosed?.();
          });
      }}
    >
      <BaseDialog.Portal container={usePopupContainer()}>
        {/* 遮罩和对话框包在一起，后开的整个盖住先开的。正在关时点得到底下 */}
        <div className="pointer-events-none absolute inset-0 z-50">
          <BaseDialog.Backdrop
            forceRender
            className={cx(
              backdrop,
              backdropMotion,
              "pointer-events-auto data-ending-style:pointer-events-none",
            )}
          />
          <BaseDialog.Viewport className="absolute inset-0 z-50 flex items-center justify-center p-6">
            <BaseDialog.Popup
              ref={popup}
              {...modalMark}
              // 只有几个按钮的，读屏打开时连说明一起念
              role={Children.toArray(props.children).length > 0 ? "dialog" : "alertdialog"}
              onKeyDown={onKeyDown}
              initialFocus={() => firstFocus(popup.current, danger)}
              finalFocus={
                focusAfterClose && (() => (hasOpenModal() ? false : (focusAfterClose() ?? true)))
              }
              className={cx(
                "pointer-events-auto flex max-h-full max-w-full rounded-ui-2xl bg-ui-bg-raised shadow-ui-lg outline-none forced-colors:border",
                wide ? "w-110" : "w-100",
                centerMotion,
                noDrag,
              )}
            >
              <Content {...props} form={form} busy={busy} reason={reason} run={run} />
            </BaseDialog.Popup>
          </BaseDialog.Viewport>
        </div>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

function firstFocus(popup: HTMLElement | null, danger: boolean) {
  const find = (selector: string) =>
    [...(popup?.querySelectorAll<HTMLElement>(selector) ?? [])].find((element) =>
      element.checkVisibility(),
    );
  const field = danger ? undefined : find(FIELDS);
  // 和按 Tab 进来一样全选，默认的名称可以直接改掉
  if (field instanceof HTMLInputElement) field.select();
  return (
    field ??
    (danger ? undefined : find("[data-action=primary]:enabled")) ??
    find("[data-action=cancel]:enabled") ??
    popup
  );
}

type ContentProps = DialogProps & {
  form: RefObject<HTMLFormElement | null>;
  busy: Which | null;
  reason: string;
  run: (which: Which) => void;
};

/** 正在关的时候不再更新：删完以后，标题不会先变成“永久删除 0 个文件？”再消失 */
const Content = memo(
  function Content({
    title,
    description,
    danger = false,
    tone = danger ? "error" : undefined,
    primary,
    cancel = CANCEL,
    other,
    children,
    form,
    busy,
    reason,
    run,
  }: ContentProps) {
    const mac = usePlatform() === "mac";
    const hasChildren = Children.toArray(children).length > 0;
    const button = (which: Which, action: DialogAction) => ({
      "data-action": which,
      disabled: action.disabled || (busy !== null && busy !== which),
      loading: busy === which,
      children: action.label,
    });
    return (
      <form
        ref={form}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          // 对话框在 React 里还是外面表单的下级，不让外面的表单也跟着提交
          event.stopPropagation();
          // 危险操作只能点按钮，在输入框里按回车不算
          if (!danger) run("primary");
        }}
        className="flex min-w-0 flex-1 flex-col py-6"
      >
        <div className="flex shrink-0 gap-3 px-6">
          {tone && <StatusIcon tone={tone} size={24} />}
          <BaseDialog.Title className="min-w-0 flex-1 text-ui-lg font-semibold wrap-anywhere text-ui-text-primary">
            {title}
          </BaseDialog.Title>
        </div>
        {(description || hasChildren) && (
          // 上下各多留 4，里面控件的焦点描边才不会被裁掉
          <div
            className={cx(
              "relative -mb-1 min-h-0 overflow-y-auto overscroll-contain px-6 py-1",
              thinScroll,
            )}
          >
            {description && (
              <BaseDialog.Description
                render={<div />}
                className={cx("text-ui-sm wrap-anywhere text-ui-text-secondary", tone && "pl-9")}
              >
                {description}
              </BaseDialog.Description>
            )}
            {hasChildren && <div className={description ? "pt-5" : "pt-4"}>{children}</div>}
          </div>
        )}
        {reason && (
          <div role="alert" className="flex shrink-0 gap-1 px-6 pt-3 text-ui-xs text-ui-error-text">
            {/* 图标比一行字矮 2 */}
            <StatusIcon tone="error" size={16} className="mt-px" />
            <span className="min-w-0 wrap-anywhere">{reason}</span>
          </div>
        )}
        <ActionRow
          className="shrink-0 px-6 pt-5"
          primary={
            <Button
              {...button("primary", primary)}
              variant={danger ? "danger" : "primary"}
              {...(danger ? { onClick: () => run("primary") } : { type: "submit" })}
            />
          }
          cancel={
            cancel && (
              <Button
                {...button("cancel", cancel)}
                variant="secondary"
                onClick={() => run("cancel")}
              />
            )
          }
          other={
            other && (
              <Button
                {...button("other", other)}
                variant={mac ? "danger" : "secondary"}
                onClick={() => run("other")}
              />
            )
          }
        />
      </form>
    );
  },
  (_, next) => !next.open,
);

export type ConfirmOptions = Pick<
  DialogProps,
  "title" | "description" | "tone" | "danger" | "focusAfterClose"
> & {
  /** 主要按钮，写清动作。要等结果的写 onClick，没成功时返回原因 */
  primary: DialogAction;
  /** 不传就是“取消” */
  cancelLabel?: string;
};

type Request = { options: ConfirmOptions; resolve: (agreed: boolean) => void };
type Host = { holdsFocus: () => boolean; show: (request: Request) => void };

const hosts: Host[] = [];
/** 还没有 <ConfirmHost /> 时先排着 */
const waiting: Request[] = [];

function flush() {
  const host = hosts.find((one) => one.holdsFocus()) ?? hosts.at(-1);
  if (host) for (const request of waiting.splice(0)) host.show(request);
}

/**
 * 先问一句再做，在任何地方调用：if (await confirm({ title: "清空回收站？", danger: true, primary: { label: "清空" } })) …
 * 点了主要按钮是 true，取消和 Esc 是 false。几个一起问的一个一个来。窗口里要放一个 <ConfirmHost />
 */
export const confirm = (options: ConfirmOptions): Promise<boolean> =>
  new Promise((resolve) => {
    waiting.push({ options, resolve });
    flush();
  });

/** 放在窗口最外层，每个窗口只放一个。confirm() 问的话出现在这里 */
export function ConfirmHost() {
  const container = usePopupContainer();
  const [requests, setRequests] = useState<Request[]>([]);
  const [closing, setClosing] = useState(false);
  const agreed = useRef(false);
  const current = requests[0];

  const unanswered = useRef(requests);
  useEffect(() => {
    unanswered.current = requests;
  });
  useEffect(() => {
    const host: Host = {
      holdsFocus: () => container?.current?.contains(document.activeElement) ?? false,
      show: (request) => setRequests((all) => [...all, request]),
    };
    hosts.push(host);
    flush();
    return () => {
      hosts.splice(hosts.indexOf(host), 1);
      // 窗口关了，没答的都算取消
      for (const { resolve } of unanswered.current) resolve(false);
    };
  }, [container]);

  const { primary, cancelLabel = "取消", ...options } = current?.options ?? NOTHING;
  const passed = (result: DialogResult) => {
    agreed.current = result !== false && typeof result !== "string";
    return result;
  };
  return (
    <Dialog
      {...options}
      open={current !== undefined && !closing}
      onOpenChange={() => {
        current?.resolve(agreed.current);
        agreed.current = false;
        setClosing(true);
      }}
      onClosed={() => {
        setRequests((all) => all.slice(1));
        setClosing(false);
      }}
      primary={{
        ...primary,
        onClick: (data) => {
          const result = primary.onClick?.(data);
          return result instanceof Promise ? result.then(passed) : passed(result);
        },
      }}
      cancel={{ label: cancelLabel }}
    />
  );
}

const NOTHING: ConfirmOptions = { title: "", primary: { label: "" } };
