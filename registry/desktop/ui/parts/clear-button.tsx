"use client";

import { X } from "lucide-react";
import { cx, layer, layerHover } from "@/components/ui/lib";

/** 清空输入框。照用户自己删掉那样发出 input 事件，受控的、不受控的都能收到 */
export function clearInput(input: HTMLInputElement) {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, "");
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

export type ClearButtonProps = {
  /** 清掉的不是输入框里的字时传，例如选好的日期、颜色。不传就清空同一层的输入框 */
  onClear?: () => void;
  /** 读屏念的名称 */
  label?: string;
  /** 用来排布，还有什么时候藏起来，例如 peer-placeholder-shown:hidden */
  className?: string;
};

/**
 * 输入框里的清除图标，24 见方，和小号的图标按钮一个样子。放在输入框的同一层，清完焦点回到输入框里。
 * 用键盘时直接全选删除就行，所以不占一次 Tab
 */
export function ClearButton({ onClear, label = "清除", className }: ClearButtonProps) {
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label={label}
      // 不让输入框失去焦点
      onMouseDown={(event) => event.preventDefault()}
      onClick={(event) => {
        const input = event.currentTarget.parentElement?.querySelector("input");
        if (onClear) onClear();
        else if (input) clearInput(input);
        input?.focus();
      }}
      className={cx(
        "flex size-6 shrink-0 cursor-default items-center justify-center rounded-ui-md text-ui-text-secondary",
        layer,
        layerHover,
        className,
      )}
    >
      <X size={16} />
    </button>
  );
}
