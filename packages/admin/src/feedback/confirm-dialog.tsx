"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { type ReactNode, type RefObject, useRef, useState } from "react";
import { Button } from "../basic/button.tsx";
import { centerBox, overlayClass } from "../parts/dialog-shell.tsx";
import { cx, isComposing } from "../common/lib.ts";
import { StatusIcon } from "./status-icon.tsx";
import { TextField } from "../form/text-field.tsx";

export type ConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** normal 是提醒，danger 用在删除这类不能恢复的操作上 */
  type?: "normal" | "danger";
  /** 写成问句，例如“删除 3 项内容？” */
  title: string;
  /** 写清会失去什么 */
  message: ReactNode;
  /** 影响特别大时，要求照着输入这几个字才能继续，通常是对象的名称 */
  typeToConfirm?: string;
  /** 输入框上面的一句，默认“输入“某某”继续” */
  typeLabel?: string;
  /** 写动作，例如“删除” */
  confirmLabel: string;
  cancelLabel?: string;
  /**
   * 确认了才执行。返回 Promise 时，等它完成再关，中间不能取消。
   * 没成功时返回 false 或者抛出错误，确认框留着让人再试，原因由页面用轻提示说明
   */
  onConfirm: () => void | boolean | Promise<void | boolean>;
  /** 确认后，打开它的按钮会跟着消失时用（例如删掉的那一行）：焦点放到哪里，一般是表格。取消时仍然回到按钮上 */
  focusAfterConfirm?: RefObject<HTMLElement | null>;
  /** 关好了：动画放完，焦点也还回去了。接着要打开别的对话框时写在这里，不然焦点会被抢回来 */
  onClosed?: () => void;
};

/**
 * 二次确认 ConfirmDialog：打开时焦点放在“取消”上，免得误按回车就执行；要输入名称的放在输入框里。
 * 点遮罩不会关
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  type = "normal",
  title,
  message,
  typeToConfirm,
  typeLabel = `输入“${typeToConfirm}”继续`,
  confirmLabel,
  cancelLabel = "取消",
  onConfirm,
  focusAfterConfirm,
  onClosed,
}: ConfirmDialogProps) {
  const cancel = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  /** 已经点了确认。这一行可能在 onConfirm 里就没了，确认框会跟着一起拿掉，所以一点就记下 */
  const confirmed = useRef(false);
  const [busy, setBusy] = useState(false);
  const [typed, setTyped] = useState("");
  const locked = typeToConfirm !== undefined && typed.trim() !== typeToConfirm;

  const confirm = async () => {
    if (!open || locked || busy) return;
    setBusy(true);
    confirmed.current = true;
    let done = false;
    try {
      done = (await onConfirm()) !== false;
    } finally {
      confirmed.current = done;
      setBusy(false);
      if (done) onOpenChange(false);
    }
  };

  return (
    <AlertDialog.Root
      open={open}
      onOpenChange={(next) => {
        if (busy) return;
        confirmed.current = false;
        onOpenChange(next);
      }}
      onOpenChangeComplete={(now) => {
        if (now) return;
        setTyped("");
        // 焦点在拿掉弹窗时才还回去，再等一拍
        if (onClosed) setTimeout(onClosed);
      }}
    >
      <AlertDialog.Portal>
        {/* 从弹窗里打开时也要画遮罩，不然两层白底分不开 */}
        <AlertDialog.Backdrop forceRender className={overlayClass} />
        <AlertDialog.Popup
          initialFocus={typeToConfirm === undefined ? cancel : input}
          finalFocus={() => (confirmed.current && focusAfterConfirm?.current) || true}
          className={cx(centerBox, "flex w-105 flex-col gap-5 overflow-y-auto p-6")}
        >
          <div className="flex gap-3">
            <StatusIcon tone={type === "danger" ? "error" : "warning"} size={24} />
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <AlertDialog.Title className="text-ui-lg font-ui-semibold text-ui-text-primary">
                {title}
              </AlertDialog.Title>
              <AlertDialog.Description className="text-ui-md text-ui-text-secondary">
                {message}
              </AlertDialog.Description>
              {typeToConfirm !== undefined && (
                <label className="flex flex-col gap-1.5 pt-2 text-ui-sm text-ui-text-primary">
                  {typeLabel}
                  <TextField
                    ref={input}
                    value={typed}
                    onValueChange={setTyped}
                    // 不用 disabled：没成功时焦点还要留在这里
                    readOnly={busy}
                    placeholder={typeToConfirm}
                    autoComplete="off"
                    onKeyDown={(event) => {
                      if (event.key === "Enter" && !isComposing(event)) void confirm();
                    }}
                  />
                </label>
              )}
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <AlertDialog.Close disabled={busy} render={<Button ref={cancel} variant="outline" />}>
              {cancelLabel}
            </AlertDialog.Close>
            <Button
              variant={type === "danger" ? "danger-solid" : "primary"}
              disabled={locked}
              loading={busy}
              onClick={confirm}
            >
              {confirmLabel}
            </Button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
