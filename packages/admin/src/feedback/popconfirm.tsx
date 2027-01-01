"use client";

import { Popover as BasePopover } from "@base-ui/react/popover";
import { type ReactElement, type ReactNode, type RefObject, useRef, useState } from "react";
import { Button } from "../basic/button.tsx";
import { PopoverPanel, type PopoverPlacement } from "../parts/popover-panel.tsx";
import { PopoverTitle } from "./popover.tsx";
import { StatusIcon } from "./status-icon.tsx";

export type PopconfirmProps = PopoverPlacement & {
  /** 点它打开，例如表格行里的“停用” */
  trigger: ReactElement;
  /** 写成问句，例如“停用这个账号？” */
  title: string;
  /** 写清点了以后会怎样 */
  message?: ReactNode;
  /** 写动作，例如“停用” */
  confirmLabel: string;
  cancelLabel?: string;
  /**
   * 确认了才执行。返回 Promise 时，等它完成再关，中间不能取消。
   * 没成功时返回 false 或者抛出错误，气泡留着让人再试，原因由页面用轻提示说明
   */
  onConfirm: () => void | boolean | Promise<void | boolean>;
  /** 确认后，打开它的按钮会跟着消失时用（例如移出的那一行）：焦点放到哪里，一般是表格。取消时仍然回到按钮上 */
  focusAfterConfirm?: RefObject<HTMLElement | null>;
};

/**
 * 气泡确认 Popconfirm：行内的小操作用。删除这类不能恢复的用二次确认 ConfirmDialog。
 * 打开时焦点放在“取消”上，免得误按回车就执行
 */
export function Popconfirm({
  trigger,
  title,
  message,
  confirmLabel,
  cancelLabel = "取消",
  onConfirm,
  focusAfterConfirm,
  side,
  align,
}: PopconfirmProps) {
  const cancel = useRef<HTMLButtonElement>(null);
  /** 已经点了确认。这一行可能在 onConfirm 里就没了，气泡会跟着一起拿掉，所以一点就记下 */
  const confirmed = useRef(false);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    if (busy) return;
    setBusy(true);
    confirmed.current = true;
    let done = false;
    try {
      done = (await onConfirm()) !== false;
    } finally {
      confirmed.current = done;
      setBusy(false);
      if (done) setOpen(false);
    }
  };

  return (
    <BasePopover.Root
      open={open}
      onOpenChange={(next) => {
        if (busy) return;
        confirmed.current = false;
        setOpen(next);
      }}
    >
      <BasePopover.Trigger render={trigger} />
      <PopoverPanel
        side={side}
        align={align}
        initialFocus={cancel}
        finalFocus={() => (confirmed.current && focusAfterConfirm?.current) || true}
        className="w-65 gap-3 overflow-y-auto p-4"
      >
        <div className="flex gap-2">
          <StatusIcon tone="warning" />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <PopoverTitle>{title}</PopoverTitle>
            {message && (
              <BasePopover.Description className="text-ui-sm text-ui-text-secondary">
                {message}
              </BasePopover.Description>
            )}
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <BasePopover.Close
            disabled={busy}
            render={<Button ref={cancel} variant="outline" size="sm" />}
          >
            {cancelLabel}
          </BasePopover.Close>
          <Button size="sm" loading={busy} onClick={confirm}>
            {confirmLabel}
          </Button>
        </div>
      </PopoverPanel>
    </BasePopover.Root>
  );
}
