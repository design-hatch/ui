import type { ReactNode } from "react";
import { cx } from "@/components/ui/lib";

export type DividerProps = {
  orientation?: "horizontal" | "vertical";
  /** 写在线中间的字，例如“或” */
  children?: ReactNode;
  className?: string;
};

/** 分割线 Divider：优先用间距分组，间距不够清楚时再加线 */
export function Divider({ orientation = "horizontal", children, className }: DividerProps) {
  const line = "h-px flex-1 bg-ui-border-default forced-colors:bg-[CanvasText]";
  if (children)
    return (
      <div role="separator" className={cx("flex items-center gap-3", className)}>
        <span className={line} />
        <span className="text-ui-xs text-ui-text-secondary">{children}</span>
        <span className={line} />
      </div>
    );
  return (
    <div
      role="separator"
      aria-orientation={orientation}
      className={cx(
        "shrink-0 bg-ui-border-default forced-colors:bg-[CanvasText]",
        orientation === "horizontal" ? "h-px" : "h-4 w-px",
        className,
      )}
    />
  );
}
