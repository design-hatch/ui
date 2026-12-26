"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import { type ReactNode, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { cx } from "@/components/ui/lib";
import { dialogBackdropMotion, dialogMotion } from "@/components/ui/transitions";

export type DialogProps = {
  open: boolean;
  /** 点任何一个按钮、按 Esc、点外面时传 false */
  onOpenChange: (open: boolean) => void;
  /** 直接写要做的事，例如“注销账号？” */
  title: string;
  /** 写清后果，或者为什么要填 */
  description?: ReactNode;
  /** 不能恢复的操作：主要按钮变红，焦点先放在次要按钮上，点外面不关 */
  danger?: boolean;
  /**
   * 主要按钮，写具体动作，不写“确定”。点了就关；onClick 返回 Promise 时等它完成再关，中间关不掉。
   * 没成功时返回 false 或者抛出错误，对话框留着让人再试
   */
  primary: { label: string; onClick?: () => void | boolean | Promise<void | boolean> };
  /** 次要按钮，不传就是“取消”。点了就关 */
  secondary?: { label: string; onClick?: () => void };
  /** 要填写的内容。有它时变宽、右上角有关闭，在输入框里按回车也会提交。输入框用放在白色面板里的样子 */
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
  children,
}: DialogProps) {
  const body = useRef<HTMLDivElement>(null);
  const primaryButton = useRef<HTMLButtonElement>(null);
  const secondaryButton = useRef<HTMLButtonElement>(null);
  const [busy, setBusy] = useState(false);
  const form = children !== undefined;
  const Root = danger ? AlertDialog.Root : BaseDialog.Root;

  const submit = async () => {
    if (busy || !open) return;
    let result = primary.onClick?.();
    if (result instanceof Promise) {
      setBusy(true);
      try {
        result = await result;
      } finally {
        setBusy(false);
      }
    }
    if (result !== false) onOpenChange(false);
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
            initialFocus={() =>
              body.current?.querySelector<HTMLElement>(FIELDS) ??
              (danger ? secondaryButton : primaryButton).current
            }
            className={cx(
              "flex max-h-full w-full flex-col rounded-t-ui-3xl bg-ui-bg-raised shadow-ui-lg outline-none ui-tablet:rounded-ui-3xl",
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
                  void submit();
                },
              })}
              className="flex min-h-0 flex-1 flex-col pt-3 pb-[max(2rem,env(safe-area-inset-bottom))] ui-tablet:py-8"
            >
              <span
                aria-hidden
                className="mb-6 h-1 w-9 shrink-0 self-center rounded-ui-full bg-ui-border-strong ui-tablet:hidden"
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
                  {...(form ? { type: "submit" } : { onClick: () => void submit() })}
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
