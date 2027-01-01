"use client";

import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { isComposing } from "@ui/base-web/composing";
import {
  Children,
  createContext,
  type KeyboardEvent,
  memo,
  type ReactNode,
  type RefObject,
  use,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { ActionRow } from "../common/action-row.tsx";
import { Button, type PlainButtonProps } from "../basic/button.tsx";
import { cx, focusInner, isVisible, mergeClasses, noDrag, thinScroll } from "../common/lib.ts";
import { ActionPlace } from "../parts/action-place.ts";
import { useDialogFocus } from "../parts/dialog-focus.ts";
import { backdrop, modalMark } from "../parts/floating.ts";
import { keepEvents } from "../parts/keep-events.ts";
import { createHosts } from "../parts/window-hosts.ts";
import { backdropMotion, centerMotion } from "../parts/transitions.ts";
import { usePlatform, usePopupContainer } from "../common/platform.tsx";
import { StatusIcon, type StatusTone } from "./status-icon.tsx";

/** 没成功时返回原因，写在按钮上面；写在出错那一格下面的，返回 false，焦点停到第一个出错的格子。两种都留着对话框让人再试 */
export type DialogResult = void | boolean | string;

export type DialogClassNames = {
  /** 整块面板，例如改宽度 */
  panel?: string;
  title?: string;
  message?: string;
  /** 放 children 的那一块 */
  content?: string;
  /** 最下面放按钮的那一块 */
  actions?: string;
};

export type DialogProps = {
  open: boolean;
  /** 点任何一个按钮、按 Esc 时传 false。不管怎么关都要做的事写在这里 */
  onOpenChange: (open: boolean) => void;
  /** 直接写要做的事，例如“永久删除 3 个文件？” */
  title: ReactNode;
  /** 写清后果 */
  message?: ReactNode;
  /** 标题前面的图标。不能恢复的操作写 error */
  tone?: StatusTone;
  /** 输入框、清单这类内容。太长时在中间滚动，按钮一直看得到。在输入框里按回车就是提交。有写错了还没改的，先停到那一格 */
  children?: ReactNode;
  /** 没成功的原因，写在按钮上面。onSubmit 里返回的原因自己会写出来，这里给页面自己记着的用 */
  error?: ReactNode;
  /** 最下面的按钮，用 ActionRow 排。提交用 DialogSubmit，关掉用 DialogClose */
  actions: ReactNode;
  /**
   * 点了 DialogSubmit，或者在输入框里按了回车。不传就只是关掉。返回 Promise 时等它完成再关，中间关不掉。
   * 填写的内容从 data 里按输入框的 name 取，例如 data.get("name")
   */
  onSubmit?: (data: FormData) => DialogResult | Promise<DialogResult>;
  /** 宽 440，放列表、对比时用。平时宽 400 */
  wide?: boolean;
  /** 关掉时，打开它的地方可能已经没了时用（例如删掉的那一行）：返回焦点放到哪里。不传就放到它后面的那一个上 */
  focusAfterClose?: () => HTMLElement | null | undefined;
  /** 关好了：动画放完，焦点也还回去了 */
  onClosed?: () => void;
  classNames?: DialogClassNames;
};

/** 对话框的状态，里面的按钮读它 */
type DialogState = {
  /** 正在等哪个按钮的结果 */
  busy: string | null;
  submit: () => void;
  close: (button: string, before: DialogCloseProps["onClick"]) => void;
};

const DialogContext = createContext<DialogState>({ busy: null, submit() {}, close() {} });

const FIELDS =
  "input:not([type=hidden],[aria-hidden=true]):enabled, textarea:enabled:not([aria-hidden=true]), [role=combobox]:not([aria-disabled=true],:disabled)";
const SUBMIT = "submit";
const SUBMIT_BUTTON = `[data-action=${SUBMIT}]`;
const FAILED = "没有完成，请重试";

/**
 * 对话框 Dialog：只在必须马上决定时用。打开时焦点进第一个输入框，没有就在提交按钮上；提交按钮是红色的
 * （不能恢复的操作），焦点在“取消”上，回车等于取消。关掉后回到打开它的地方。点遮罩不关。只是先问一句的，用下面的 confirm()
 */
export function Dialog(props: DialogProps) {
  const { open, onOpenChange, wide = false, focusAfterClose, onClosed, classNames } = props;
  const popup = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const { finalFocus, settle } = useDialogFocus(popup, open, focusAfterClose);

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

  const run = async (button: string, act: DialogProps["onSubmit"]) => {
    const { current } = live;
    if (!current.props.open || current.busy) return;
    const wrong = button === SUBMIT && firstWrong(form.current);
    if (wrong) return wrong.focus();
    const mine = current.round;
    current.busy = true;
    setReason("");
    let result: DialogResult;
    try {
      const pending = act?.(new FormData(form.current ?? undefined));
      if (pending instanceof Promise) setBusy(button);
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
    // 等页面把出错的格子标出来。这时又打开了别的对话框的，不把焦点抢回来
    else
      setTimeout(() => {
        if (popup.current?.contains(document.activeElement)) firstInvalid(popup.current)?.focus();
      });
  };

  const submit = () => {
    const button = popup.current?.querySelector(SUBMIT_BUTTON);
    if (button && !button.matches(":disabled")) void run(SUBMIT, live.current.props.onSubmit);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Enter" || isComposing(event)) return;
    // 按住回车打开的，不能接着把主要按钮也按了
    if (event.repeat && !(event.target instanceof HTMLTextAreaElement)) event.preventDefault();
    // 单选、复选用空格选，回车和在输入框里一样，是主要按钮。套在里面的对话框自己管
    else if (
      event.target instanceof HTMLElement &&
      event.target.matches("[role=radio], [role=checkbox]") &&
      form.current?.contains(event.target)
    )
      form.current.requestSubmit();
    // 点了一下空白处，焦点在整个框上：回车照样有用
    else if (event.target === event.currentTarget)
      if (!isDanger(popup.current)) submit();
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
            settle();
            onClosed?.();
          });
      }}
    >
      <BaseDialog.Portal container={usePopupContainer()}>
        {/* 遮罩和对话框包在一起，后开的整个盖住先开的。正在关时点得到底下 */}
        <div {...keepEvents} className="pointer-events-none absolute inset-0 z-50">
          <BaseDialog.Backdrop
            forceRender
            // 点遮罩不关，焦点也留在里面
            onMouseDown={(event) => {
              event.preventDefault();
              // 正在写的输入框已经先离开了，见 parts/use-leave-on-press.ts
              if (document.activeElement === document.body) popup.current?.focus();
            }}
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
              initialFocus={() => firstFocus(popup.current)}
              finalFocus={finalFocus}
              className={mergeClasses(
                "pointer-events-auto flex max-h-full max-w-full rounded-ui-2xl bg-ui-bg-raised ground-ui-raised shadow-ui-lg outline-none forced-colors:border",
                wide ? "w-110" : "w-100",
                centerMotion,
                noDrag,
                classNames?.panel,
              )}
            >
              <Content
                {...props}
                form={form}
                reason={reason}
                state={{ busy, submit, close: (button, before) => void run(button, before) }}
              />
            </BaseDialog.Popup>
          </BaseDialog.Viewport>
        </div>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

/**
 * 第一个写错了还没改的，例如日期框里的 2026-02-30：它的值是空的，不拦就当成没填交出去了。
 * 由输入框自己用 setCustomValidity 写明。必填这些不管，页面自己判断
 */
const firstWrong = (form: HTMLFormElement | null) =>
  ([...(form?.elements ?? [])] as HTMLInputElement[]).find(
    ({ willValidate, validity }) => willValidate && validity.customError,
  );

/** 页面标成出错的第一格 */
const firstInvalid = (popup: HTMLElement) =>
  [...popup.querySelectorAll<HTMLElement>("[aria-invalid=true]")].find(
    (element) => element.tabIndex >= 0 && !element.matches(":disabled") && isVisible(element),
  );

/** 里面的放不下、要滚动才看得完时，上面、下面还有没有 */
function useMore(box: RefObject<HTMLElement | null>) {
  const [more, setMore] = useState({ above: false, below: false });
  useLayoutEffect(() => {
    const element = box.current;
    if (!element) return;
    const look = () => {
      const { scrollTop, scrollHeight, clientHeight } = element;
      const above = scrollTop >= 1;
      const below = scrollHeight - clientHeight - scrollTop > 1;
      setMore((now) => (now.above === above && now.below === below ? now : { above, below }));
    };
    look();
    element.addEventListener("scroll", look, { passive: true });
    const observer = new ResizeObserver(look);
    // 内容变多时，自己可能早就到头了，不再变高
    for (const one of [element, ...element.children]) observer.observe(one);
    return () => {
      element.removeEventListener("scroll", look);
      observer.disconnect();
    };
  });
  return more;
}

/** 提交按钮是红色的：不能恢复，不让人一按回车就做了 */
const isDanger = (popup: HTMLElement | null) =>
  popup?.querySelector(SUBMIT_BUTTON)?.matches("[data-danger]") ?? false;

function firstFocus(popup: HTMLElement | null) {
  const danger = isDanger(popup);
  const find = (selector: string) =>
    [...(popup?.querySelectorAll<HTMLElement>(selector) ?? [])].find(isVisible);
  const field = danger ? undefined : find(FIELDS);
  // 和按 Tab 进来一样全选，默认的名称可以直接改掉
  if (field instanceof HTMLInputElement) field.select();
  return (
    field ??
    (danger ? undefined : find(`${SUBMIT_BUTTON}:enabled`)) ??
    // 要先选一个，主要按钮才能点
    (danger ? undefined : find("[role=radio][tabindex='0']:enabled")) ??
    find("[data-action=close]:enabled") ??
    popup
  );
}

const edge = "pointer-events-none absolute inset-x-0 border-t border-ui-border-default";

type ContentProps = DialogProps & {
  form: RefObject<HTMLFormElement | null>;
  reason: string;
  state: DialogState;
};

/** 正在关的时候不再更新：删完以后，标题不会先变成“永久删除 0 个文件？”再消失 */
const Content = memo(
  function Content({
    title,
    message,
    tone,
    children,
    error,
    actions,
    classNames,
    form,
    reason,
    state,
  }: ContentProps) {
    const hasChildren = Children.toArray(children).length > 0;
    const scroller = useRef<HTMLDivElement>(null);
    const { above, below } = useMore(scroller);
    const failed = reason || error;
    return (
      <form
        ref={form}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          // 对话框在 React 里还是外面表单的下级，不让外面的表单也跟着提交
          event.stopPropagation();
          // 危险操作只能点按钮，在输入框里按回车不算
          if (!isDanger(event.currentTarget)) state.submit();
        }}
        className="flex min-w-0 flex-1 flex-col py-6"
      >
        <div className="flex shrink-0 gap-3 px-6">
          {tone && <StatusIcon tone={tone} size={24} />}
          <BaseDialog.Title
            className={mergeClasses(
              "min-w-0 flex-1 text-ui-lg font-ui-semibold wrap-anywhere text-ui-text-primary",
              classNames?.title,
            )}
          >
            {title}
          </BaseDialog.Title>
        </div>
        {(message || hasChildren) && (
          <div className="relative mt-1 -mb-1 flex min-h-0 flex-col">
            <div
              ref={scroller}
              // 放不下时要能停进来，用方向键、PageDown 往下看。里面没有别的能停的也看得完
              {...((above || below) && { tabIndex: 0, role: "group", "aria-label": "对话框内容" })}
              className={cx(
                focusInner,
                // 下面多留 4，最后一个控件的焦点描边才不会被裁掉；Tab 走到的那一格，标题和报错也滚出来
                "relative min-h-0 scroll-py-8 overflow-y-auto overscroll-contain px-6 pb-1",
                thinScroll,
              )}
            >
              {message && (
                <BaseDialog.Description
                  render={<div />}
                  className={mergeClasses(
                    "text-ui-sm wrap-anywhere text-ui-text-secondary",
                    tone && "pl-9",
                    classNames?.message,
                  )}
                >
                  {message}
                </BaseDialog.Description>
              )}
              {hasChildren && (
                <div className={mergeClasses(message ? "pt-5" : "pt-4", classNames?.content)}>
                  {children}
                </div>
              )}
            </div>
            {/* 触控板上滚动条平时不出现，靠线看出还有没看到的 */}
            {above && <div className={cx(edge, "top-0")} />}
            {below && <div className={cx(edge, "bottom-0")} />}
          </div>
        )}
        {failed && (
          <div role="alert" className="flex shrink-0 gap-1 px-6 pt-3 text-ui-xs text-ui-error-text">
            {/* 图标比一行字矮 2 */}
            <StatusIcon tone="error" size={16} className="mt-px" />
            <span className="min-w-0 wrap-anywhere">{failed}</span>
          </div>
        )}
        <DialogContext value={state}>
          <div className={mergeClasses("shrink-0 px-6 pt-5", classNames?.actions)}>{actions}</div>
        </DialogContext>
      </form>
    );
  },
  (_, next) => !next.open,
);

export type DialogSubmitProps = Omit<PlainButtonProps, "type" | "loading" | "onClick">;

/** 对话框的提交按钮，放在 actions 里。点了执行 onSubmit，没完成时转圈。不能恢复的操作写 variant="danger" */
export function DialogSubmit({ variant, disabled, ...rest }: DialogSubmitProps) {
  const { busy, submit } = use(DialogContext);
  const danger = variant === "danger";
  return (
    <Button
      {...rest}
      {...(danger ? { onClick: submit, "data-danger": "" } : { type: "submit" })}
      data-action={SUBMIT}
      variant={variant}
      loading={busy === SUBMIT}
      disabled={disabled || (busy !== null && busy !== SUBMIT)}
    />
  );
}

export type DialogCloseProps = Omit<PlainButtonProps, "type" | "loading" | "onClick"> & {
  /** 关掉之前做的事，例如“不保存”。返回值和 onSubmit 一样：等 Promise 完成再关，返回原因就不关。按 Esc 不会执行它 */
  onClick?: () => DialogResult | Promise<DialogResult>;
};

/** 关掉对话框的按钮，放在 actions 里，默认是次要按钮；放在 ActionRow 的 other 里的，macOS 上是红色 */
export function DialogClose({ variant, disabled, onClick, ...rest }: DialogCloseProps) {
  const id = useId();
  const { busy, close } = use(DialogContext);
  const other = use(ActionPlace) === "other";
  const mac = usePlatform() === "mac";
  return (
    <Button
      {...rest}
      data-action={other ? "other" : "close"}
      variant={variant ?? (other && mac ? "danger" : "secondary")}
      loading={busy === id}
      disabled={disabled || (busy !== null && busy !== id)}
      onClick={() => close(id, onClick)}
    />
  );
}

export type ConfirmOptions = Pick<DialogProps, "tone" | "focusAfterClose"> & {
  /** 直接写要做的事，例如“永久删除 3 个文件？” */
  title: string;
  /** 写清后果 */
  message?: string;
  /** 不能恢复的操作：主要按钮变红，标题前面有图标，焦点先放在“取消”上，回车等于取消 */
  danger?: boolean;
  primary: {
    /** 写清动作，例如“移到归档”，不写“是”“确定” */
    label: string;
    /** 要等结果的写在这里，没成功时返回原因 */
    onClick?: () => DialogResult | Promise<DialogResult>;
  };
  /** 不传就是“取消” */
  cancelLabel?: string;
};

type Request = { options: ConfirmOptions; resolve: (agreed: boolean) => void };
const { send, useHost } = createHosts<(request: Request) => void>("ConfirmHost");

/**
 * 先问一句再做，在任何地方调用：if (await confirm({ title: "清空回收站？", danger: true, primary: { label: "清空" } })) …
 * 点了主要按钮是 true，取消和 Esc 是 false。几个一起问的一个一个来，正在问的那句再问一遍（快捷键连按两下）直接是 false。
 * 窗口里要放一个 <ConfirmHost />
 */
export const confirm = (options: ConfirmOptions): Promise<boolean> =>
  new Promise((resolve) => send((ask) => ask({ options, resolve })));

/** 放在窗口最外层，每个窗口只放一个。confirm() 问的话出现在这里 */
export function ConfirmHost() {
  const [current, setCurrent] = useState<Request>();
  const [closing, setClosing] = useState(false);
  const agreed = useRef(false);
  // 还没答的，第一个正在问。连按两下时第二下比渲染早，要当场看得到，所以不放在状态里
  const unanswered = useRef<Request[]>([]);
  const [ask] = useState(() => (request: Request) => {
    const { title, message } = request.options;
    const asking = unanswered.current.some(
      ({ options }) => options.title === title && options.message === message,
    );
    if (asking) return request.resolve(false);
    unanswered.current.push(request);
    setCurrent((now) => now ?? request);
  });
  useHost(ask);

  // 窗口关了，没答的都算取消
  useEffect(
    () => () => {
      for (const { resolve } of unanswered.current) resolve(false);
    },
    [],
  );

  const {
    primary,
    cancelLabel = "取消",
    danger = false,
    tone = danger ? "error" : undefined,
    ...options
  } = current?.options ?? NOTHING;
  const passed = (result: DialogResult) => {
    agreed.current = result !== false && typeof result !== "string";
    return result;
  };
  return (
    <Dialog
      {...options}
      tone={tone}
      open={current !== undefined && !closing}
      onOpenChange={() => {
        if (unanswered.current[0] === current) unanswered.current.shift();
        current?.resolve(agreed.current);
        agreed.current = false;
        setClosing(true);
      }}
      onClosed={() => {
        setCurrent(unanswered.current[0]);
        setClosing(false);
      }}
      onSubmit={() => {
        const result = primary.onClick?.();
        return result instanceof Promise ? result.then(passed) : passed(result);
      }}
      actions={
        <ActionRow
          primary={
            <DialogSubmit variant={danger ? "danger" : "primary"}>{primary.label}</DialogSubmit>
          }
          cancel={<DialogClose>{cancelLabel}</DialogClose>}
        />
      }
    />
  );
}

const NOTHING: ConfirmOptions = { title: "", primary: { label: "" } };
