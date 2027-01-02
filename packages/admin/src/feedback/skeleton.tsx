import type { ReactNode } from "react";
import { mergeClasses } from "../common/lib.ts";

export type SkeletonGroupProps = {
  /** 只给读屏念，画面上看不到。传 false 不念 */
  label?: string | false;
  className?: string;
  children: ReactNode;
};

/**
 * 骨架屏的外框，自己拼形状时用它包住几个 SkeletonBlock。读屏只念一次 label，里面的色块都跳过。
 * 一页有几块骨架时，只留一块念，其余传 false
 */
export function SkeletonGroup({ label = "正在加载", className, children }: SkeletonGroupProps) {
  return (
    <div role={label ? "status" : undefined} className={className}>
      {label && <span className="sr-only">{label}</span>}
      {children}
    </div>
  );
}

/** 一个色块，大小和圆角由 className 给，照着真实内容写，例如 h-3.5 w-45 rounded-ui-sm */
export const SkeletonBlock = ({ className }: { className: string }) => (
  <span
    aria-hidden
    className={mergeClasses(
      "block max-w-full shrink-0 animate-pulse bg-(--ui-skeleton-bg) [animation-duration:1.5s] [animation-timing-function:linear] motion-reduce:animate-none forced-colors:border",
      className,
    )}
  />
);
