import type { ReactNode } from "react";
import { cx, type IconComponent, mergeClasses } from "../common/lib.ts";

export type TagTone = "neutral" | "brand" | "success" | "warning" | "error" | "info";

const TEXT: Record<TagTone, string> = {
  neutral: "text-ui-text-secondary",
  brand: "text-ui-brand-text",
  success: "text-ui-success-text",
  warning: "text-ui-warning-text",
  error: "text-ui-error-text",
  info: "text-ui-info-text",
};
const SUBTLE: Record<TagTone, string> = {
  neutral: "bg-(--ui-neutral-bg,var(--color-ui-bg-sunken))",
  brand: "bg-(--ui-tag-bg,var(--color-ui-brand-muted))",
  success: "bg-(--ui-tag-bg,var(--color-ui-success-muted))",
  warning: "bg-(--ui-tag-bg,var(--color-ui-warning-muted))",
  error: "bg-(--ui-tag-bg,var(--color-ui-error-muted))",
  info: "bg-(--ui-tag-bg,var(--color-ui-info-muted))",
};
const OUTLINE: Record<TagTone, string> = {
  neutral: "border-ui-border-default",
  brand: "border-ui-brand-border",
  success: "border-ui-success-border",
  warning: "border-ui-warning-border",
  error: "border-ui-error-border",
  info: "border-ui-info-border",
};

export type TagProps = {
  /** “进行中”用 info，不用 brand：品牌色只表示分类和位置 */
  tone?: TagTone;
  variant?: "subtle" | "outline";
  icon?: IconComponent;
  children: ReactNode;
  className?: string;
};

/** 标签 Tag：表示状态或分类，不能点。文字要写清楚，不只靠颜色。放在选中的行里、和它一样颜色的底上，会自己换成白底 */
export function Tag({
  tone = "neutral",
  variant = "subtle",
  icon: Icon,
  children,
  className,
}: TagProps) {
  return (
    <span
      className={mergeClasses(
        // 描边一直在，浅底的看不见，Windows 高对比度下才出现
        "inline-flex min-h-5 max-w-full shrink-0 items-center gap-1 rounded-ui-sm border px-[5px] text-ui-xs font-ui-medium whitespace-nowrap",
        TEXT[tone],
        variant === "subtle" ? cx("border-transparent", SUBTLE[tone]) : OUTLINE[tone],
        className,
      )}
    >
      {Icon && <Icon size={12} className="shrink-0" />}
      <span className="truncate">{children}</span>
    </span>
  );
}
