import type { ReactNode } from "react";
import { cx, mergeClasses } from "../common/lib.ts";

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

export type SkeletonProps = {
  /** 和要出来的内容一样的形状。表格的骨架在 Table 里，传 loading */
  type?: "text" | "card" | "list" | "detail" | "chart";
  /** 读屏念的字。一页有几块骨架时，只留一块念，其余传 false */
  label?: string | false;
  className?: string;
};

const framed =
  "rounded-ui-md bg-ui-bg-surface ground-ui-surface inset-ring inset-ring-ui-border-default forced-colors:border";

/** 柱子的高度，长短不一才像真实内容 */
const BARS = [
  "h-22.5",
  "h-32.5",
  "h-27.5",
  "h-40",
  "h-35",
  "h-45",
  "h-30",
  "h-37.5",
  "h-25",
  "h-42.5",
  "h-35",
  "h-47.5",
];

const times = (count: number, render: (index: number) => ReactNode) =>
  Array.from({ length: count }, (_, index) => render(index));

/** 骨架屏 Skeleton：第一次打开页面时用，内容到了直接换。加载失败要换成空状态，不要一直显示 */
export function Skeleton({ type = "text", label, className }: SkeletonProps) {
  if (type === "text")
    return (
      <SkeletonGroup label={label} className={mergeClasses("flex flex-col gap-3", className)}>
        <SkeletonBlock className="h-3.5 rounded-ui-sm" />
        <SkeletonBlock className="h-3.5 rounded-ui-sm" />
        <SkeletonBlock className="h-3.5 w-45 rounded-ui-sm" />
      </SkeletonGroup>
    );
  if (type === "card")
    return (
      <SkeletonGroup
        label={label}
        className={mergeClasses("flex flex-col gap-3 p-4", framed, className)}
      >
        <SkeletonBlock className="h-30 rounded-ui-md" />
        <SkeletonBlock className="h-4 w-40 rounded-ui-sm" />
        <SkeletonBlock className="h-3 rounded-ui-sm" />
        <SkeletonBlock className="h-3 w-50 rounded-ui-sm" />
      </SkeletonGroup>
    );
  if (type === "list")
    return (
      <SkeletonGroup
        label={label}
        className={mergeClasses("flex flex-col gap-5 p-4", framed, className)}
      >
        {times(3, (index) => (
          <div key={index} className="flex items-center gap-3">
            <SkeletonBlock className="size-8 rounded-ui-full" />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <SkeletonBlock className="h-3.5 w-35 rounded-ui-sm" />
              <SkeletonBlock className="h-3 rounded-ui-sm" />
            </div>
          </div>
        ))}
      </SkeletonGroup>
    );
  if (type === "detail")
    return (
      <SkeletonGroup
        label={label}
        className={mergeClasses("flex flex-col gap-5 p-5", framed, className)}
      >
        <SkeletonBlock className="h-4.5 w-30 rounded-ui-sm" />
        {times(3, (index) => (
          <div key={index} className="flex gap-6">
            {times(2, (column) => (
              <div key={column} className="flex min-w-0 flex-1 flex-col gap-2">
                <SkeletonBlock className="h-3 w-16 rounded-ui-sm" />
                <SkeletonBlock className="h-3.5 w-30 rounded-ui-sm" />
              </div>
            ))}
          </div>
        ))}
      </SkeletonGroup>
    );
  return (
    <SkeletonGroup
      label={label}
      className={mergeClasses("flex h-50 items-end gap-4 px-2", className)}
    >
      {BARS.map((height, index) => (
        <SkeletonBlock key={index} className={cx("min-w-0 flex-1 rounded-ui-sm", height)} />
      ))}
    </SkeletonGroup>
  );
}
