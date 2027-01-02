import type { ReactNode } from "react";
import { mergeClasses } from "../common/lib.ts";

export type SkeletonGroupProps = {
  /** 读屏念的字。一页有几块骨架时，只留一块念，其余传 false */
  label?: string | false;
  /** 几个 SkeletonBlock，照着真实内容排 */
  children: ReactNode;
  /** 照着真实内容的排布写，例如 flex flex-col gap-3 */
  className?: string;
};

/**
 * 骨架屏 SkeletonGroup：内容要等 1 秒以上时用，占满放它的地方，内容到了直接换。加载失败要换成整页状态，不要一直显示。
 * 读屏只念一次 label，里面的色块都跳过
 */
export function SkeletonGroup({ label = "正在加载", className, children }: SkeletonGroupProps) {
  return (
    <div role={label ? "status" : undefined} className={mergeClasses("relative w-full", className)}>
      {label && <span className="sr-only">{label}</span>}
      {children}
    </div>
  );
}

export type SkeletonBlockProps = {
  /** 大小和圆角，照着真实内容写，例如 h-4 w-60 rounded-ui-full */
  className: string;
};

/** 一个色块，1.5 秒明暗一次 */
export const SkeletonBlock = ({ className }: SkeletonBlockProps) => (
  <span
    aria-hidden
    className={mergeClasses(
      "block max-w-full shrink-0 animate-pulse bg-(--ui-skeleton-bg) [animation-duration:1.5s] [animation-timing-function:linear] motion-reduce:animate-none forced-colors:border",
      className,
    )}
  />
);
