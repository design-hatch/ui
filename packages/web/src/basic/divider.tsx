import type { ReactNode } from "react";
import { mergeClasses } from "../common/lib.ts";

export type DividerProps = {
  /** 写在线中间的字，例如“或” */
  children?: ReactNode;
  /** 例如左边缩进，和列表里的文字对齐：pl-4 */
  className?: string;
};

const line = "h-px flex-1 bg-ui-border-default forced-colors:bg-[CanvasText]";

/** 分割线 Divider：优先用留白分开，区块之间不加线 */
export function Divider({ children, className }: DividerProps) {
  return (
    <div role="separator" className={mergeClasses("flex items-center gap-3", className)}>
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
