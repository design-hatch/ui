import type { ReactNode } from "react";
import { IconSlot } from "@/components/ui/parts/icon-slot";
import { cx } from "@/components/ui/lib";

const TONES = {
  brand: "bg-ui-brand-muted text-ui-brand-text",
  neutral: "bg-ui-bg-sunken text-ui-text-secondary",
  success: "bg-ui-success-muted text-ui-success-text",
  warning: "bg-ui-warning-muted text-ui-warning-text",
  info: "bg-ui-info-muted text-ui-info-text",
  /** 放在浅品牌色底上，例如菜单里正在看的那一项 */
  raised: "bg-ui-bg-raised text-ui-brand-text",
};

const SIZES = {
  sm: { box: "size-10 rounded-ui-lg", icon: 20 },
  md: { box: "size-14 rounded-ui-xl", icon: 28 },
  lg: { box: "size-18 rounded-ui-2xl", icon: 36 },
} as const;

export type FeatureIconProps = {
  /** 写好的图标，例如 <Zap /> */
  icon: ReactNode;
  /** 一组功能用同一种颜色，不要一个一种 */
  tone?: keyof typeof TONES;
  size?: keyof typeof SIZES;
};

/** 功能图标 FeatureIcon：放在功能介绍前面，只起装饰作用，读屏跳过 */
export function FeatureIcon({ icon, tone = "brand", size = "md" }: FeatureIconProps) {
  return (
    <span
      className={cx(
        "inline-flex shrink-0 items-center justify-center transition-colors duration-ui-fast",
        TONES[tone],
        SIZES[size].box,
      )}
    >
      <IconSlot size={SIZES[size].icon}>{icon}</IconSlot>
    </span>
  );
}
