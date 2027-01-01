"use client";

import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import { type ReactNode, use } from "react";
import { Button, type ButtonProps } from "../basic/button.tsx";
import { IconButton } from "../basic/icon-button.tsx";
import { mergeClasses } from "../common/lib.ts";
import {
  centerBox,
  DialogBusy,
  DialogForm,
  type DialogSubmitHandler,
  overlayClass,
  useFirstFocus,
  useSubmitting,
} from "../parts/dialog-shell.tsx";

export type DialogProps = {
  open: boolean;
  /** 点关闭、按 Esc、点遮罩时传 false。填了一半的表单，在这里先问一声再关 */
  onOpenChange: (open: boolean) => void;
  /** 写要做什么，例如“新建分类” */
  title: ReactNode;
  /** 标题后面，例如 sm 的 Tag */
  badge?: ReactNode;
  /** 标题那一行的右边、关闭按钮的左边，放 sm 的 IconButton */
  trailing?: ReactNode;
  /** 内容多时用 lg（640）。超过一屏就改用抽屉或新页面 */
  size?: "md" | "lg";
  /** 最下面靠右的按钮，主要的放最后：<><DialogClose>取消</DialogClose><DialogSubmit>保存</DialogSubmit></> */
  actions: ReactNode;
  /** 里面是表单时传：点 DialogSubmit、在输入框里按回车都会调用。返回 Promise 时，做完之前算正在提交 */
  onSubmit?: DialogSubmitHandler;
  /** 正在提交：Esc、点遮罩和关闭都不起作用。里面的输入框也要锁住时，由外面记着传进来 */
  busy?: boolean;
  /** 关掉时，打开它的按钮可能已经没了时用（例如处理完的那一行）：返回焦点放到哪里，不返回就回到按钮上 */
  focusAfterClose?: () => HTMLElement | null | undefined;
  /** 关好了：动画放完，焦点也还回去了。接着要打开别的对话框时写在这里，不然焦点会被抢回来 */
  onClosed?: () => void;
  children: ReactNode;
  /** 整块面板，例如改宽度 */
  className?: string;
  classNames?: {
    /** 标题那一行 */
    header?: string;
    title?: string;
    content?: string;
    actions?: string;
  };
};

/** 对话框 Dialog：打开时焦点进第一个输入框，没有输入框就放在主要按钮上，关闭后回到打开它的地方 */
export function Dialog({
  open,
  onOpenChange,
  title,
  badge,
  trailing,
  size = "md",
  actions,
  onSubmit,
  busy: wantsBusy = false,
  focusAfterClose,
  onClosed,
  children,
  className,
  classNames,
}: DialogProps) {
  const focus = useFirstFocus();
  const { busy, submit } = useSubmitting(wantsBusy, onSubmit);
  return (
    <BaseDialog.Root
      open={open}
      onOpenChange={(next) => !busy && onOpenChange(next)}
      // 焦点在拿掉弹窗时才还回去，再等一拍
      onOpenChangeComplete={(next) => !next && onClosed && setTimeout(onClosed)}
    >
      <BaseDialog.Portal>
        {/* 从抽屉里打开时也要画遮罩，不然两层白底分不开 */}
        <BaseDialog.Backdrop forceRender className={overlayClass} />
        <BaseDialog.Popup
          initialFocus={focus.initialFocus}
          finalFocus={() => focusAfterClose?.() ?? true}
          className={mergeClasses(
            centerBox,
            "flex flex-col",
            size === "md" ? "w-120" : "w-160",
            className,
          )}
        >
          <DialogBusy value={busy}>
            <DialogForm locked={busy || !open} submit={submit}>
              <div
                className={mergeClasses(
                  "flex items-center gap-2 pt-5 pr-4 pb-3 pl-6",
                  classNames?.header,
                )}
              >
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <BaseDialog.Title
                    className={mergeClasses(
                      "min-w-0 text-ui-lg font-ui-semibold text-ui-text-primary",
                      classNames?.title,
                    )}
                  >
                    {title}
                  </BaseDialog.Title>
                  {badge}
                </div>
                {trailing}
                <BaseDialog.Close
                  disabled={busy}
                  render={<IconButton icon={X} label="关闭" size="sm" tooltip={false} />}
                />
              </div>
              <div
                ref={focus.body}
                className={mergeClasses(
                  "relative flex min-h-0 flex-col gap-4 overflow-y-auto px-6 py-0.5",
                  classNames?.content,
                )}
              >
                {children}
              </div>
              <div
                ref={focus.actions}
                className={mergeClasses(
                  "flex justify-end gap-2 px-6 pt-4 pb-5",
                  classNames?.actions,
                )}
              >
                {actions}
              </div>
            </DialogForm>
          </DialogBusy>
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

/** 提交按钮，放在 Dialog、Drawer 的 actions 里，配合 onSubmit 用。正在提交时自己转圈 */
export const DialogSubmit = ({ loading, ...rest }: ButtonProps) => (
  <Button {...rest} type="submit" loading={use(DialogBusy) || loading} />
);

/** 关闭按钮，放在 Dialog、Drawer 的 actions 里，和点右上角的关闭一样。正在提交时点不了 */
export const DialogClose = ({ disabled, children, ...rest }: ButtonProps) => (
  <BaseDialog.Close
    disabled={use(DialogBusy) || disabled}
    render={<Button variant="outline" {...rest} />}
  >
    {children}
  </BaseDialog.Close>
);
