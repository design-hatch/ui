import type { ReactNode } from "react";
import { cx, focusEdge, lockedText } from "@/components/ui/lib";

/** 长得像链接的按钮：不是去某个地址，是做一件事，例如“清空”“忘记密码” */
export function LinkButton({
  onClick,
  disabled = false,
  className,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  /** 只用来排布 */
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cx(
        "shrink-0 cursor-default rounded-ui-xs border-b border-transparent text-ui-sm font-medium",
        disabled
          ? "text-ui-text-disabled"
          : "text-ui-brand-text transition-colors duration-ui-fast hover:border-current active:text-ui-text-primary",
        focusEdge,
        lockedText,
        className,
      )}
    >
      {children}
    </button>
  );
}
