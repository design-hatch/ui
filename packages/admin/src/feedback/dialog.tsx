"use client";

import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import { type ReactNode, useRef } from "react";
import { IconButton } from "../basic/icon-button.tsx";
import { cx } from "../common/lib.ts";
import { backdropMotion, centerMotion } from "../parts/transitions.ts";

/**
 * 遮罩：盖住整个屏幕，侧边菜单和顶部栏也在下面。
 * 弹窗、抽屉和下拉、气泡都是 z-50，后打开的在上面；通知和轻提示是 z-60，一直在最上面
 */
export const overlayBox = "fixed inset-0 z-50 bg-ui-bg-overlay";
export const overlayClass = cx(overlayBox, backdropMotion);

/** 屏幕正中的一块，四周至少留 24 */
export const centerBox = cx(
  "fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-48px)] max-w-[calc(100vw-48px)] -translate-1/2 rounded-ui-lg bg-ui-bg-raised ground-ui-raised shadow-ui-lg outline-none forced-colors:border",
  centerMotion,
);

export type DialogProps = {
  open: boolean;
  /** 点关闭、按 Esc、点遮罩时传 false。填了一半的表单，在这里先问一声再关 */
  onOpenChange: (open: boolean) => void;
  /** 写要做什么，例如“新建分类” */
  title: string;
  /** 内容多时用 lg（640）。超过一屏就改用抽屉或新页面 */
  size?: "md" | "lg";
  /** 取消和主要按钮。按钮写动作，不写“是”和“否” */
  footer: ReactNode;
  /** 正在提交：Esc、点遮罩和关闭按钮都不起作用 */
  busy?: boolean;
  /** 里面是表单时传：主要按钮写 type="submit"，在输入框里按回车也会提交 */
  onSubmit?: () => void;
  /** 关掉时，打开它的按钮可能已经没了时用（例如处理完的那一行）：返回焦点放到哪里，不返回就回到按钮上 */
  focusAfterClose?: () => HTMLElement | null | undefined;
  /** 关好了：动画放完，焦点也还回去了。接着要打开别的对话框时写在这里，不然焦点会被抢回来 */
  onClosed?: () => void;
  children: ReactNode;
};

/** 对话框 Dialog：打开时焦点进第一个输入框，没有输入框就放在主要按钮上，关闭后回到打开它的地方 */
export function Dialog({
  open,
  onOpenChange,
  title,
  size = "md",
  footer,
  busy = false,
  onSubmit,
  focusAfterClose,
  onClosed,
  children,
}: DialogProps) {
  const { body, actions, initialFocus } = useFirstFocus();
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
          initialFocus={initialFocus}
          finalFocus={() => focusAfterClose?.() ?? true}
          className={cx(centerBox, "flex flex-col", size === "md" ? "w-120" : "w-160")}
        >
          <DialogForm busy={busy || !open} onSubmit={onSubmit}>
            <div className="flex items-center gap-2 pt-5 pr-4 pb-3 pl-6">
              <BaseDialog.Title className="min-w-0 flex-1 text-ui-lg font-semibold text-ui-text-primary">
                {title}
              </BaseDialog.Title>
              <BaseDialog.Close
                disabled={busy}
                render={<IconButton icon={X} label="关闭" size="sm" tooltip={false} />}
              />
            </div>
            <div
              ref={body}
              className="relative flex min-h-0 flex-col gap-4 overflow-y-auto px-6 py-0.5"
            >
              {children}
            </div>
            <div ref={actions} className="flex justify-end gap-2 px-6 pt-4 pb-5">
              {footer}
            </div>
          </DialogForm>
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

/** 对话框和抽屉打开时焦点放哪里：第一个输入框，没有就是最后一个能点的按钮，一般是主要按钮 */
export function useFirstFocus() {
  const body = useRef<HTMLDivElement>(null);
  const actions = useRef<HTMLDivElement>(null);
  return {
    body,
    actions,
    initialFocus: () =>
      body.current?.querySelector<HTMLElement>(FIELDS) ??
      [...(actions.current?.querySelectorAll<HTMLElement>("button:enabled") ?? [])].at(-1) ??
      true,
  };
}

/** 里面是表单时包一层，在输入框里按回车也会提交 */
export function DialogForm({
  busy,
  onSubmit,
  children,
}: Pick<DialogProps, "busy" | "onSubmit" | "children">) {
  if (!onSubmit) return children;
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        // 弹层在 React 里还是外面表单的下级，不让外面的表单也跟着提交
        event.stopPropagation();
        if (!busy) onSubmit();
      }}
      className="flex min-h-0 flex-1 flex-col"
    >
      {children}
    </form>
  );
}

const FIELDS =
  "input:not([type=hidden],[aria-hidden=true]):enabled, textarea:enabled, [role=combobox]:enabled";
