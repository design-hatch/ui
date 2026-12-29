import type { ReactNode } from "react";
import { cx } from "@/components/ui/lib";

export type DividerProps = {
  /** 左边缩进 16，和列表里的文字对齐 */
  inset?: boolean;
  /** 写在线中间的字，例如“或” */
  children?: ReactNode;
  className?: string;
};

const line = "h-px flex-1 bg-ui-border-default forced-colors:bg-[CanvasText]";

/** 分割线 Divider：优先用留白分开，区块之间不加线 */
export function Divider({ inset = false, children, className }: DividerProps) {
  return (
    <div role="separator" className={cx("flex items-center gap-3", inset && "pl-4", className)}>
      <span className={line} />
      {children && (
        <>
          <span className="text-ui-sm text-ui-text-secondary">{children}</span>
          <span className={line} />
        </>
      )}
    </div>
  );
}
