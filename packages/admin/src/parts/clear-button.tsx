"use client";

import { CircleX } from "lucide-react";
import { mergeClasses } from "../common/lib.ts";

/** 输入框里的清除图标。用键盘时直接全选删除就行，所以不占一次 Tab */
export function ClearButton({ onClear, className }: { onClear: () => void; className?: string }) {
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label="清除"
      // 不让输入框失去焦点
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClear}
      className={mergeClasses(
        "relative shrink-0 text-ui-text-tertiary transition-colors duration-ui-fast after:absolute after:-inset-1.5 hover:text-ui-text-secondary",
        className,
      )}
    >
      <CircleX size={16} />
    </button>
  );
}
