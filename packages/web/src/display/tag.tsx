import type { ReactNode } from "react";
import { IconSlot } from "../parts/icon-slot.tsx";
import { cx, mergeClasses } from "../common/lib.ts";

export type TagTone = "neutral" | "brand" | "success" | "warning" | "error" | "info";

const SUBTLE: Record<TagTone, string> = {
  neutral: "bg-(--ui-neutral-bg,var(--color-ui-bg-disabled)) text-ui-text-secondary",
  brand: "bg-ui-brand-muted text-ui-brand-text",
  success: "bg-ui-success-muted text-ui-success-text",
  warning: "bg-ui-warning-muted text-ui-warning-text",
  error: "bg-ui-error-muted text-ui-error-text",
  info: "bg-ui-info-muted text-ui-info-text",
};
const OUTLINE: Record<TagTone, string> = {
  neutral: "text-ui-text-secondary inset-ring-ui-border-strong",
  brand: "text-ui-brand-text inset-ring-ui-brand-text",
  success: "text-ui-success-text inset-ring-ui-success-text",
  warning: "text-ui-warning-text inset-ring-ui-warning-text",
  error: "text-ui-error-text inset-ring-ui-error-text",
  info: "text-ui-info-text inset-ring-ui-info-text",
};

export type TagProps = {
  tone?: TagTone;
  variant?: "subtle" | "outline";
  /** 写好的图标，例如 <Clock3 /> */
  icon?: ReactNode;
  children: ReactNode;
  /** 例如 ml-auto */
  className?: string;
};

/** 标签 Tag：标出分类和状态，不能点。能点的筛选用筛选标签 */
export function Tag({ tone = "neutral", variant = "subtle", icon, children, className }: TagProps) {
  return (
    <span
      // w-fit：外面竖着排时不被拉成一整条
      className={mergeClasses(
        "inline-flex min-h-6 w-fit max-w-full shrink-0 items-center gap-1 rounded-ui-full px-2 text-ui-xs font-ui-medium whitespace-nowrap forced-colors:outline forced-colors:-outline-offset-1",
        variant === "subtle" ? SUBTLE[tone] : cx("inset-ring", OUTLINE[tone]),
        className,
      )}
    >
      {icon && <IconSlot size={12}>{icon}</IconSlot>}
      <span className="truncate">{children}</span>
    </span>
  );
}
