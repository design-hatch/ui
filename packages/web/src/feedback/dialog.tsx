"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import {
  Children,
  createContext,
  type ReactNode,
  use,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Button, type ButtonProps } from "../basic/button.tsx";
import { IconButton } from "../basic/icon-button.tsx";
import { cx, mergeClasses } from "../common/lib.ts";
import { dialogBackdropMotion, dialogMotion } from "../parts/transitions.ts";

/** 对话框的状态，里面的按钮读它 */
const DialogContext = createContext({ busy: false, close: () => {} });

export type DialogClassNames = {
  /** 整块面板：宽度、圆角、底色 */
  panel?: string;
  title?: string;
  message?: string;
  /** 放 error 和 children 的那一块：间隔 */
  content?: string;
  /** 放按钮的那一行：对齐、方向 */
  actions?: string;
};

export type DialogProps = {
  open: boolean;
  /** 点 DialogClose、提交完、按 Esc、点外面时传 false。不管怎么关都要做的事写在这里 */
  onOpenChange: (open: boolean) => void;
  /** 直接写要做的事，例如“注销账号？” */
  title: ReactNode;
  /** 写清后果，或者为什么要填 */
  message?: ReactNode;
  /** 要填写的内容，输入框写上 name。有它时变宽、右上角有关闭，在输入框里按回车也会提交 */
  children?: ReactNode;
  /** 没提交成功的原因，放 <Banner tone="error">，排在要填写的内容上面 */
  error?: ReactNode;
  /**
   * 最下面的按钮，次要的写在前面，主要的在最后。提交用 DialogSubmit，关闭用 DialogClose，文字写具体动作，不写“确定”。
   * 手机上从下往上排、铺满，平板起靠右排成一行。只是看一眼、选一个就走的可以不写，例如手机上的目录
   */
  actions?: ReactNode;
  /**
   * 点了 DialogSubmit。返回 Promise 时等它完成再关，中间转圈、关不掉。
   * 填写的内容从 data 里按输入框的 name 取，例如 data.get("phone")，不用每个输入框都受控。
   * 没填对、没提交成功这类预料中的失败返回 false，对话框留着让人再试。
   * 抛出错误时也留着，但会当成程序出错上报，不要用来表示失败
   */
  onSubmit?: (data: FormData) => void | boolean | Promise<void | boolean>;
  /** 不能恢复的操作：读屏当成警告念，焦点先放在第一个按钮上，点外面不关。提交的按钮另外写 variant="danger" */
  alert?: boolean;
  /** 关掉时，打开它的按钮可能已经没了时用（例如删掉的那一行）：返回焦点放到哪里，不返回就回到按钮上 */
  focusAfterClose?: () => HTMLElement | null | undefined;
  classNames?: DialogClassNames;
};

const FIELDS =
  "input:not([type=hidden],[aria-hidden=true]):enabled, textarea:enabled, select:enabled, [role=combobox]:enabled";

/**
 * 对话框 Dialog：需要用户马上决定或填写时才用。手机上从底部出来，按钮上下排。
 * 打开时焦点进第一个输入框，没有就放在最后一个按钮上，关闭后回到打开它的地方。内容很长时中间滚动，按钮一直看得到
 */
export function Dialog({
  open,
  onOpenChange,
  title,
  message,
  children,
  error,
  actions,
  onSubmit,
  alert = false,
  focusAfterClose,
  classNames,
}: DialogProps) {
  const body = useRef<HTMLDivElement>(null);
  const buttons = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  /** null、false 不算有内容 */
  const filled = Children.toArray(children).length > 0;
  const Root = alert ? AlertDialog.Root : BaseDialog.Root;

  /** 现在是第几次。关掉或整个拿掉就换下一次，之前没完成的提交作废，不会再关掉后来打开的 */
  const round = useRef(0);
  useLayoutEffect(() => {
    if (!open) return;
    return () => {
      round.current += 1;
      setBusy(false);
    };
  }, [open]);

  const submit = async (data: FormData) => {
    if (busy || !open) return;
    const mine = round.current;
    let result = onSubmit?.(data);
    if (result instanceof Promise) {
      setBusy(true);
      try {
        result = await result;
      } finally {
        if (mine === round.current) setBusy(false);
      }
    }
    if (result !== false && mine === round.current) onOpenChange(false);
  };

  /** 正在收起时按钮还在，再点一次不重复 */
  const close = () => {
    if (open && !busy) onOpenChange(false);
  };

  const firstFocus = () => {
    // 下拉选择在手机上换成系统的，藏起来的那个停不上去
    const field = [...(body.current?.querySelectorAll<HTMLElement>(FIELDS) ?? [])].find((one) =>
      one.checkVisibility(),
    );
    const all = [...(buttons.current?.querySelectorAll<HTMLElement>("button, a[href]") ?? [])];
    return field ?? (alert ? all[0] : all.at(-1)) ?? true;
  };

  const Box = onSubmit ? "form" : "div";
  return (
    <Root open={open} onOpenChange={(next) => !busy && onOpenChange(next)}>
      <BaseDialog.Portal>
        {/* 从另一个对话框里打开时也要画遮罩，不然两层白底分不开 */}
        <BaseDialog.Backdrop
          forceRender
          className={cx("fixed inset-0 z-50 bg-ui-bg-overlay", dialogBackdropMotion)}
        />
        <BaseDialog.Viewport className="fixed inset-0 z-50 flex items-end justify-center overflow-hidden pt-12 ui-tablet:items-center ui-tablet:p-8">
          <BaseDialog.Popup
            data-dialog=""
            initialFocus={firstFocus}
            finalFocus={focusAfterClose && (() => focusAfterClose() ?? true)}
            className={mergeClasses(
              "flex max-h-full w-full flex-col rounded-t-ui-3xl ground-ui-raised bg-ui-bg-raised shadow-ui-lg outline-none ui-tablet:rounded-ui-3xl forced-colors:border",
              filled ? "ui-tablet:max-w-130" : "ui-tablet:max-w-110",
              dialogMotion,
              classNames?.panel,
            )}
          >
            <Box
              {...(onSubmit && {
                noValidate: true,
                onSubmit: (event) => {
                  event.preventDefault();
                  // 对话框在 React 里还是外面表单的下级，不让外面的表单也跟着提交
                  event.stopPropagation();
                  void submit(new FormData(event.currentTarget as HTMLFormElement));
                },
              })}
              className="flex min-h-0 flex-1 flex-col pt-3 pb-[max(2rem,env(safe-area-inset-bottom))] ui-tablet:py-8"
            >
              <span
                aria-hidden
                className="mb-6 h-1 w-9 shrink-0 self-center rounded-ui-full bg-ui-border-strong ui-tablet:hidden forced-colors:bg-[CanvasText]"
              />
              <div className="flex shrink-0 gap-3 px-4 ui-tablet:px-8">
                <BaseDialog.Title
                  className={mergeClasses(
                    "min-w-0 flex-1 text-ui-3xl leading-ui-snug font-ui-bold wrap-anywhere text-ui-text-primary",
                    Boolean(message) && "pb-2",
                    classNames?.title,
                  )}
                >
                  {title}
                </BaseDialog.Title>
                {filled && (
                  <BaseDialog.Close
                    disabled={busy}
                    render={
                      <IconButton icon={<X />} label="关闭" variant="subtle" tooltip={false} />
                    }
                  />
                )}
              </div>
              {/* 上下各多留 2，输入框聚焦的外框才不会被裁掉。按 Tab 滚过去时多滚 8，描边才露得全 */}
              <div
                ref={body}
                className="relative -my-0.5 min-h-0 scroll-py-2 overflow-y-auto overscroll-contain px-4 py-0.5 ui-tablet:px-8"
              >
                {message && (
                  <BaseDialog.Description
                    render={<div />}
                    className={mergeClasses(
                      "text-ui-lg text-ui-text-secondary",
                      // 不伸到右上角的关闭下面
                      filled && "pr-13",
                      classNames?.message,
                    )}
                  >
                    {message}
                  </BaseDialog.Description>
                )}
                {(error || filled) && (
                  <div className={mergeClasses("flex flex-col gap-6 pt-6", classNames?.content)}>
                    {error}
                    {children}
                  </div>
                )}
              </div>
              {actions && (
                <div
                  ref={buttons}
                  // 按钮多、字长，一行放不下时换行，不伸到面板外面
                  className={mergeClasses(
                    "flex shrink-0 flex-col-reverse gap-3 px-4 pt-6 ui-tablet:flex-row ui-tablet:flex-wrap ui-tablet:justify-end ui-tablet:px-8",
                    classNames?.actions,
                  )}
                >
                  <DialogContext value={{ busy, close }}>{actions}</DialogContext>
                </div>
              )}
            </Box>
          </BaseDialog.Popup>
        </BaseDialog.Viewport>
      </BaseDialog.Portal>
    </Root>
  );
}

/** 不带 href 的那一种 Button */
type ActionProps = Exclude<ButtonProps, { href: string }>;

export type DialogSubmitProps = Omit<ActionProps, "type" | "loading">;

/** 对话框的提交按钮，放在 actions 里。点了执行 onSubmit，没完成时转圈 */
export function DialogSubmit(props: DialogSubmitProps) {
  const { busy } = use(DialogContext);
  return <Button {...props} type="submit" loading={busy} />;
}

export type DialogCloseProps = Omit<ActionProps, "type" | "loading">;

/** 关掉对话框的按钮，放在 actions 里，默认是次要按钮。另外要做的事写在 onClick；正在提交时点不了 */
export function DialogClose({
  variant = "secondary",
  disabled = false,
  onClick,
  ...rest
}: DialogCloseProps) {
  const { busy, close } = use(DialogContext);
  return (
    <Button
      {...rest}
      variant={variant}
      disabled={disabled || busy}
      onClick={(event) => {
        onClick?.(event);
        close();
      }}
    />
  );
}
