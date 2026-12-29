"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import { Children, type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { cx } from "@/components/ui/lib";
import { dialogBackdropMotion, dialogMotion } from "@/components/ui/parts/transitions";

export type DialogProps = {
  open: boolean;
  /** 点任何一个按钮、按 Esc、点外面时传 false。不管怎么关都要做的事写在这里 */
  onOpenChange: (open: boolean) => void;
  /** 直接写要做的事，例如“注销账号？” */
  title: string;
  /** 写清后果，或者为什么要填 */
  description?: ReactNode;
  /** 不能恢复的操作：主要按钮变红，焦点先放在次要按钮上，点外面不关 */
  danger?: boolean;
  /**
   * 主要按钮，写具体动作，不写“确定”。点了就关；onClick 返回 Promise 时等它完成再关，中间关不掉。
   * 填写的内容从 data 里按输入框的 name 取，例如 data.get("phone")，不用每个输入框都受控。
   * 没填对、没提交成功这类预料中的失败返回 false，对话框留着让人再试。
   * 抛出错误时也留着，但会当成程序出错上报，不要用来表示失败
   */
  primary: {
    label: string;
    onClick?: (data: FormData) => void | boolean | Promise<void | boolean>;
  };
  /** 次要按钮，不传就是“取消”。点了就关。按 Esc、点外面、点右上角的关闭时不会执行 onClick */
  secondary?: { label: string; onClick?: () => void };
  /** 关掉时，打开它的按钮可能已经没了时用（例如删掉的那一行）：返回焦点放到哪里，不返回就回到按钮上 */
  focusAfterClose?: () => HTMLElement | null | undefined;
  /**
   * 要填写的内容，输入框写上 name，用放在白色面板里的样子。有它时变宽、右上角有关闭，在输入框里按回车也会提交。
   * 没提交成功的原因也写在这里，用不能关的 Banner 放在最上面
   */
  children?: ReactNode;
};

const FIELDS =
  "input:not([type=hidden],[aria-hidden=true]):enabled, textarea:enabled, select:enabled, [role=combobox]:enabled";

/**
 * 对话框 Dialog：需要用户马上决定或填写时才用。手机上从底部出来，按钮上下排。
 * 打开时焦点进第一个输入框，没有就放在主要按钮上，关闭后回到打开它的地方。内容很长时中间滚动，按钮一直看得到
 */
export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  danger = false,
  primary,
  secondary = { label: "取消" },
  focusAfterClose,
  children,
}: DialogProps) {
  const body = useRef<HTMLDivElement>(null);
  const primaryButton = useRef<HTMLButtonElement>(null);
  const secondaryButton = useRef<HTMLButtonElement>(null);
  const [busy, setBusy] = useState(false);
  /** null、false 不算有内容 */
  const form = Children.toArray(children).length > 0;
  const Root = danger ? AlertDialog.Root : BaseDialog.Root;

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
    let result = primary.onClick?.(data);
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

  const Box = form ? "form" : "div";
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
            initialFocus={() =>
              // 下拉选择在手机上换成系统的，藏起来的那个停不上去
              [...(body.current?.querySelectorAll<HTMLElement>(FIELDS) ?? [])].find((field) =>
                field.checkVisibility(),
              ) ?? (danger ? secondaryButton : primaryButton).current
            }
            finalFocus={focusAfterClose && (() => focusAfterClose() ?? true)}
            className={cx(
              "flex max-h-full w-full flex-col rounded-t-ui-3xl bg-ui-bg-raised shadow-ui-lg outline-none ui-tablet:rounded-ui-3xl forced-colors:border",
              form ? "ui-tablet:max-w-130" : "ui-tablet:max-w-110",
              dialogMotion,
            )}
          >
            <Box
              {...(form && {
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
                  className={cx(
                    "min-w-0 flex-1 text-ui-3xl leading-ui-snug font-bold wrap-anywhere text-ui-text-primary",
                    !!description && "pb-2",
                  )}
                >
                  {title}
                </BaseDialog.Title>
                {form && (
                  <BaseDialog.Close
                    disabled={busy}
                    render={
                      <IconButton icon={<X />} label="关闭" variant="subtle" tooltip={false} />
                    }
                  />
                )}
              </div>
              {/* 上下各多留 2，输入框聚焦的外框才不会被裁掉 */}
              <div
                ref={body}
                className="relative -my-0.5 min-h-0 overflow-y-auto overscroll-contain px-4 py-0.5 ui-tablet:px-8"
              >
                {description && (
                  <BaseDialog.Description
                    render={<div />}
                    // 不伸到右上角的关闭下面
                    className={cx("text-ui-lg text-ui-text-secondary", form && "pr-13")}
                  >
                    {description}
                  </BaseDialog.Description>
                )}
                {form && <div className="pt-6">{children}</div>}
              </div>
              <div className="flex shrink-0 flex-col-reverse gap-3 px-4 pt-6 ui-tablet:flex-row ui-tablet:justify-end ui-tablet:px-8">
                <Button
                  ref={secondaryButton}
                  variant="secondary"
                  disabled={busy}
                  onClick={() => {
                    // 正在收起时按钮还在，再按一次不重复执行
                    if (!open) return;
                    secondary.onClick?.();
                    onOpenChange(false);
                  }}
                >
                  {secondary.label}
                </Button>
                <Button
                  ref={primaryButton}
                  variant={danger ? "danger" : "primary"}
                  loading={busy}
                  {...(form ? { type: "submit" } : { onClick: () => void submit(new FormData()) })}
                >
                  {primary.label}
                </Button>
              </div>
            </Box>
          </BaseDialog.Popup>
        </BaseDialog.Viewport>
      </BaseDialog.Portal>
    </Root>
  );
}
