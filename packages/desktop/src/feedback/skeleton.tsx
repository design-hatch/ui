import type { ReactNode } from "react";
import { mergeClasses } from "../common/lib.ts";

export type SkeletonGroupProps = {
  /** 只给读屏念，画面上看不到。传 false 不念 */
  label?: string | false;
  className?: string;
  children: ReactNode;
};

/**
 * 骨架屏 Skeleton：只用于首次加载，内容到了直接换。刷新时留着旧内容；加载失败换成 PageState。
 * SkeletonGroup 是外框，里面用几个 SkeletonBlock 照着要出来的内容摆，最多摆满一屏。
 * 读屏只念一次 label，色块都跳过；一个窗口里有几块骨架时，只留一块念，其余传 false
 */
export function SkeletonGroup({ label = "正在加载", className, children }: SkeletonGroupProps) {
  return (
    // relative：里面给读屏念的字是绝对定位的，不能跑到外面把滚动区撑高
    <div role={label ? "status" : undefined} className={mergeClasses("relative", className)}>
      {label && <span className="sr-only">{label}</span>}
      {children}
    </div>
  );
}

export type SkeletonBlockProps = {
  /** 大小和圆角，照着真实内容写，例如 h-3 w-40 rounded-ui-sm。长短不一才像真实内容 */
  className: string;
};

/** 一个色块 */
export const SkeletonBlock = ({ className }: SkeletonBlockProps) => (
  <span
    aria-hidden
    className={mergeClasses(
      "block max-w-full shrink-0 animate-pulse bg-(--ui-skeleton-bg) [animation-duration:1.5s] [animation-timing-function:linear] motion-reduce:animate-none forced-colors:border",
      className,
    )}
  />
);
