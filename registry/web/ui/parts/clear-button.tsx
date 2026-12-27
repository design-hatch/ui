"use client";

import { X } from "lucide-react";
import { cx } from "@/components/ui/lib";

/** 清空输入框。照用户自己删掉那样发出 input 事件，受控的、不受控的都能收到 */
export function clearInput(input: HTMLInputElement) {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, "");
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

/** 输入框里的清除图标，和输入框放在同一层。用键盘时直接全选删除就行，所以不占一次 Tab */
export function ClearButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label="清除"
      // 不让输入框失去焦点
      onMouseDown={(event) => event.preventDefault()}
      onClick={(event) => {
        const input = event.currentTarget.parentElement?.querySelector("input");
        if (!input) return;
        clearInput(input);
        input.focus();
      }}
      className={cx(
        // 点按的范围往外扩到 44
        "relative shrink-0 text-ui-text-secondary transition-colors duration-ui-fast after:absolute after:-inset-3 hover:text-ui-text-primary",
        className,
      )}
    >
      <X size={20} />
    </button>
  );
}
