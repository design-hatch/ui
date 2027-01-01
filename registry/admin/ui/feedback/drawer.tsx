"use client";

import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { ChevronDown, ChevronUp, X } from "lucide-react";
import type { ReactNode } from "react";
import { DialogForm, overlayBox, useFirstFocus } from "@/components/ui/dialog";
import { IconButton } from "@/components/ui/icon-button";
import { cx } from "@/components/ui/lib";
import { drawerBackdropMotion, drawerMotion } from "@/components/ui/parts/transitions";

export type DrawerProps = {
  open: boolean;
  /** 点关闭、按 Esc、点遮罩时传 false。编辑过还没保存的，在这里先问一声再关 */
  onOpenChange: (open: boolean) => void;
  title: string;
  /** 标题后面的状态，用 sm 的 Tag */
  status?: ReactNode;
  /** 内容多时用 lg（720） */
  size?: "md" | "lg";
  /** 不关抽屉就换到列表里的上一条、下一条。到头了的那一边不传，按钮变灰 */
  siblings?: { onPrevious?: () => void; onNext?: () => void };
  /** 取消和主要按钮。按钮写动作，不写“是”和“否” */
  footer?: ReactNode;
  /** 正在提交：Esc、点遮罩、关闭和上一条、下一条都不起作用 */
  busy?: boolean;
  /** 里面是表单时传：主要按钮写 type="submit"，在输入框里按回车也会提交 */
  onSubmit?: () => void;
  /** 关掉时，打开它的按钮可能已经没了时用（例如翻到了别的页）：返回焦点放到哪里，不返回就回到按钮上 */
  focusAfterClose?: () => HTMLElement | null | undefined;
  children: ReactNode;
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
  status,
  size = "md",
  siblings,
  footer,
  busy = false,
  onSubmit,
  focusAfterClose,
  children,
}: DrawerProps) {
  const { body, actions, initialFocus } = useFirstFocus();
  return (
    <BaseDialog.Root open={open} onOpenChange={(next) => !busy && onOpenChange(next)}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop forceRender className={cx(overlayBox, drawerBackdropMotion)} />
        <BaseDialog.Popup
          initialFocus={initialFocus}
          finalFocus={() => focusAfterClose?.() ?? true}
          className={cx(
            "fixed inset-y-0 right-0 z-50 flex max-w-full flex-col bg-ui-bg-raised pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] shadow-ui-lg outline-none max-md:w-full forced-colors:border-l",
            size === "md" ? "md:w-120" : "md:w-180",
            drawerMotion,
          )}
        >
          <DialogForm busy={busy || !open} onSubmit={onSubmit}>
            <div className="flex min-h-16 shrink-0 items-center gap-2 border-b border-ui-border-default pr-4 pl-6 max-md:min-h-14 max-md:border-b-0 max-md:pr-2 max-md:pl-4">
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <BaseDialog.Title className="min-w-0 truncate text-ui-xl font-semibold text-ui-text-primary">
                  {title}
                </BaseDialog.Title>
                {status}
              </div>
              {siblings && (
                <>
                  <Sibling
                    icon={ChevronUp}
                    label="上一条"
                    onClick={busy ? undefined : siblings.onPrevious}
                  />
                  <Sibling
                    icon={ChevronDown}
                    label="下一条"
                    onClick={busy ? undefined : siblings.onNext}
                  />
                </>
              )}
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
              ref={body}
              className="relative flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain p-6 max-md:px-4 max-md:pt-2 max-md:pb-4"
            >
              {children}
            </div>
            {footer && (
              <div
                ref={actions}
                className="flex min-h-[calc(--spacing(16)+env(safe-area-inset-bottom))] shrink-0 items-center justify-end gap-2 border-t border-ui-border-default px-6 pb-[env(safe-area-inset-bottom)] max-md:min-h-0 max-md:gap-3 max-md:px-4 max-md:pt-3 max-md:pb-[max(--spacing(3),env(safe-area-inset-bottom))] max-md:*:h-10 max-md:*:flex-1"
              >
                {footer}
              </div>
            )}
          </DialogForm>
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

type SiblingProps = {
  icon: typeof ChevronUp;
  label: string;
  onClick?: () => void;
};

const Sibling = ({ icon, label, onClick }: SiblingProps) => (
  <IconButton
    icon={icon}
    label={label}
    size="sm"
    tooltip="bottom"
    type="button"
    disabled={!onClick}
    // 一直点到头时，焦点还留在按钮上
    focusableWhenDisabled
    onClick={onClick}
  />
);
