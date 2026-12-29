import type { ReactNode } from "react";
import { cx } from "@/components/ui/lib";

export type DividerProps = {
  orientation?: "horizontal" | "vertical";
  /** 左边缩进 40，和有图标的一行里的文字对齐 */
  inset?: boolean;
  /** 放在菜单、浮层里时用 floating，线深一点 */
  on?: "panel" | "floating";
  /** 写在线中间的字，例如“或” */
  children?: ReactNode;
  className?: string;
};

/** 分割线 Divider：优先用留白和底色分组，挤在一起分不清时再加线 */
export function Divider({
  orientation = "horizontal",
  inset = false,
  on = "panel",
  children,
  className,
}: DividerProps) {
  // 用边框画：放大到 125%、150% 时，1 高的色块会发虚
  const line = cx(
    "border-t",
    on === "panel" ? "border-ui-border-subtle" : "border-ui-border-default",
  );
  if (orientation === "vertical")
    return (
      <div
        role="separator"
        aria-orientation="vertical"
        className={cx("shrink-0 border-l border-ui-border-default [:where(&)]:h-5", className)}
      />
    );
  if (children)
    return (
      <div className={cx("flex items-center gap-3", className)}>
        <span className={cx("flex-1", line)} />
        <span className="text-ui-xs text-ui-text-tertiary">{children}</span>
        <span className={cx("flex-1", line)} />
      </div>
    );
  return <div role="separator" className={cx("shrink-0", line, inset && "ml-10", className)} />;
}
