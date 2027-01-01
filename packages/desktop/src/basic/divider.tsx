import type { ReactNode } from "react";
import { cx, mergeClasses } from "../common/lib.ts";

export type DividerProps = {
  orientation?: "horizontal" | "vertical";
  /** 左边缩进多少，和上下两行里的文字对齐，例如有图标的行写 40 */
  inset?: number;
  /** 写在线中间的字，例如“或” */
  children?: ReactNode;
  className?: string;
};

/** 分割线 Divider：优先用留白和底色分组，挤在一起分不清时再加线。在菜单、浮层里自己深一点 */
export function Divider({ orientation = "horizontal", inset, children, className }: DividerProps) {
  // 用边框画：放大到 125%、150% 时，1 高的色块会发虚
  const line = "border-t border-(--ui-divider)";
  if (orientation === "vertical")
    return (
      <div
        role="separator"
        aria-orientation="vertical"
        className={mergeClasses("shrink-0 border-l border-ui-border-default h-5", className)}
      />
    );
  if (children)
    return (
      <div className={mergeClasses("flex items-center gap-3", className)}>
        <span className={cx("flex-1", line)} />
        <span className="text-ui-xs text-ui-text-tertiary">{children}</span>
        <span className={cx("flex-1", line)} />
      </div>
    );
  return (
    <div
      role="separator"
      style={inset ? { marginLeft: inset } : undefined}
      className={mergeClasses("shrink-0", line, className)}
    />
  );
}
