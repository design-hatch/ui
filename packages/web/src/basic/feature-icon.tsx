import type { ReactNode } from "react";
import { IconSlot } from "../parts/icon-slot.tsx";
import { mergeClasses } from "../common/lib.ts";

const TONES = {
  brand:
    "bg-(--ui-feature-icon-bg,var(--color-ui-brand-muted)) text-(--ui-feature-icon-text,var(--text-color-ui-brand-text))",
  neutral: "bg-(--ui-neutral-bg,var(--color-ui-bg-sunken)) text-ui-text-secondary",
  success: "bg-ui-success-muted text-ui-success-text",
  warning: "bg-ui-warning-muted text-ui-warning-text",
  info: "bg-ui-info-muted text-ui-info-text",
};

const SIZES = {
  sm: { box: "size-10 rounded-ui-lg", icon: 20 },
  md: { box: "size-14 rounded-ui-xl", icon: 28 },
  lg: { box: "size-18 rounded-ui-2xl", icon: 36 },
} as const;

export type FeatureIconProps = {
  /** 写好的图标，例如 <Zap /> */
  icon: ReactNode;
  /** 一组功能用同一种颜色，不要一个一种。brand 在选中的菜单项、禁用的选项卡片里自己换颜色 */
  tone?: keyof typeof TONES;
  size?: keyof typeof SIZES;
  /** 例如 rounded-ui-full */
  className?: string;
};

/** 功能图标 FeatureIcon：放在功能介绍前面，只起装饰作用，读屏跳过 */
export function FeatureIcon({ icon, tone = "brand", size = "md", className }: FeatureIconProps) {
  return (
    <span
      className={mergeClasses(
        "inline-flex shrink-0 items-center justify-center transition-colors duration-ui-fast",
        TONES[tone],
        SIZES[size].box,
        className,
      )}
    >
      <IconSlot size={SIZES[size].icon}>{icon}</IconSlot>
    </span>
  );
}
