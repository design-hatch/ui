"use client";

import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { IconButton } from "../basic/icon-button.tsx";
import { cx, mergeClasses } from "../common/lib.ts";
import {
  DialogBusy,
  DialogForm,
  type DialogSubmitHandler,
  overlayBox,
  useFirstFocus,
  useSubmitting,
} from "../parts/dialog-shell.tsx";
import { drawerBackdropMotion, drawerMotion } from "../parts/transitions.ts";

export type DrawerProps = {
  open: boolean;
  /** 点关闭、按 Esc、点遮罩时传 false。编辑过还没保存的，在这里先问一声再关 */
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  /** 标题后面，例如 sm 的 Tag */
  badge?: ReactNode;
  /** 标题那一行的右边、关闭按钮的左边，例如换到上一条、下一条的 sm 图标按钮 */
  trailing?: ReactNode;
  /** 内容多时用 lg（720） */
  size?: "md" | "lg";
  /** 最下面靠右的按钮，主要的放最后：<><DialogClose>取消</DialogClose><DialogSubmit>保存</DialogSubmit></> */
  actions?: ReactNode;
  /** 里面是表单时传：点 DialogSubmit、在输入框里按回车都会调用。返回 Promise 时，做完之前算正在提交 */
  onSubmit?: DialogSubmitHandler;
  /** 正在提交：Esc、点遮罩和关闭都不起作用。里面的输入框也要锁住时，由外面记着传进来 */
  busy?: boolean;
  /** 关掉时，打开它的按钮可能已经没了时用（例如翻到了别的页）：返回焦点放到哪里，不返回就回到按钮上 */
  focusAfterClose?: () => HTMLElement | null | undefined;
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

/**
 * 抽屉 Drawer：不离开列表就查看或编辑一条数据。打开时焦点进第一个输入框，没有输入框就放在主要按钮上，
 * 关闭后回到打开它的地方。要从抽屉里再打开对话框、二次确认，把它们写在 children 里。
 * 手机上占满整屏，底部的按钮 40 高、一样宽
 */
export function Drawer({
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
  children,
  className,
  classNames,
}: DrawerProps) {
  const focus = useFirstFocus();
  const { busy, submit } = useSubmitting(wantsBusy, onSubmit);
  return (
    <BaseDialog.Root open={open} onOpenChange={(next) => !busy && onOpenChange(next)}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop forceRender className={cx(overlayBox, drawerBackdropMotion)} />
        <BaseDialog.Popup
          initialFocus={focus.initialFocus}
          finalFocus={() => focusAfterClose?.() ?? true}
          className={mergeClasses(
            "fixed inset-y-0 right-0 z-50 flex max-w-full flex-col bg-ui-bg-raised ground-ui-raised pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] shadow-ui-lg outline-none max-md:w-full forced-colors:border-l",
            size === "md" ? "md:w-120" : "md:w-180",
            drawerMotion,
            className,
          )}
        >
          <DialogBusy value={busy}>
            <DialogForm locked={busy || !open} submit={submit}>
              <div
                className={mergeClasses(
                  "flex min-h-16 shrink-0 items-center gap-2 border-b border-ui-border-default pr-4 pl-6 max-md:min-h-14 max-md:border-b-0 max-md:pr-2 max-md:pl-4",
                  classNames?.header,
                )}
              >
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <BaseDialog.Title
                    className={mergeClasses(
                      "min-w-0 truncate text-ui-xl font-ui-semibold text-ui-text-primary",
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
                  render={
                    <IconButton
                      icon={X}
                      label="关闭"
                      tooltip={false}
                      className="max-md:size-10 max-md:[&>svg]:size-5"
                    />
                  }
                />
              </div>
              <div
                ref={focus.body}
                className={mergeClasses(
                  "relative flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain p-6 max-md:px-4 max-md:pt-2 max-md:pb-4",
                  classNames?.content,
                )}
              >
                {children}
              </div>
              {actions && (
                <div
                  ref={focus.actions}
                  className={mergeClasses(
                    "flex min-h-[calc(--spacing(16)+env(safe-area-inset-bottom))] shrink-0 items-center justify-end gap-2 border-t border-ui-border-default px-6 pb-[env(safe-area-inset-bottom)] max-md:min-h-0 max-md:gap-3 max-md:px-4 max-md:pt-3 max-md:pb-[max(--spacing(3),env(safe-area-inset-bottom))] max-md:*:h-10 max-md:*:flex-1",
                    classNames?.actions,
                  )}
                >
                  {actions}
                </div>
              )}
            </DialogForm>
          </DialogBusy>
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}
