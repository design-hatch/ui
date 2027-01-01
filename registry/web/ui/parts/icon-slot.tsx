import type { ReactNode } from "react";
import { cx } from "@/components/ui/lib";

const SIZES = {
  12: "*:size-3",
  16: "*:size-4",
  20: "*:size-5",
  24: "*:size-6",
  28: "*:size-7",
  36: "*:size-9",
} as const;

export type IconSize = keyof typeof SIZES;

export type IconSlotProps = {
  size: IconSize;
  className?: string;
  children: ReactNode;
};

/**
 * 放图标的格子，大小由组件定。图标传写好的，例如 icon={<Play />}，不传组件 icon={Play}：
 * 网站的页面多半在服务端渲染，组件这样的函数传不进客户端组件，写好的图标可以
 */
export function IconSlot({ size, className, children }: IconSlotProps) {
  return (
    <span aria-hidden className={cx("inline-flex shrink-0", SIZES[size], className)}>
      {children}
    </span>
  );
}
