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
 * 一个窗口里有几块骨架时，只留一块念，其余传 false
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

/** 一个色块，大小和圆角由 className 给，照着真实内容写，例如 h-3 w-40 rounded-ui-sm */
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
  type?: "text" | "list" | "card" | "detail";
  /** list 有几行，card 有几张。最多画满一屏，不用和真实的数量一样 */
  count?: number;
  /** 读屏念的字。一个窗口里有几块骨架时，只留一块念，其余传 false */
  label?: string | false;
  className?: string;
};

/** 长短不一才像真实内容，几行以后从头再来 */
const LINES = [
  ["w-30", "w-42"],
  ["w-40", "w-52"],
  ["w-24", "w-36"],
] as const;

const times = (count: number, render: (index: number) => ReactNode) =>
  Array.from({ length: Math.max(0, Math.floor(count) || 0) }, (_, index) => render(index));

/** 骨架屏 Skeleton：只用于首次加载，内容到了直接换。刷新时留着旧内容；加载失败换成 PageState */
export function Skeleton({ type = "text", count, label, className }: SkeletonProps) {
  if (type === "list")
    return (
      <SkeletonGroup label={label} className={mergeClasses("flex flex-col", className)}>
        {times(count ?? 3, (index) => {
          const [title, detail] = LINES[index % LINES.length] ?? LINES[0];
          return (
            <div key={index} className="flex min-h-14 items-center gap-3 px-3">
              <SkeletonBlock className="size-8 rounded-ui-full" />
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <SkeletonBlock className={cx("h-3 rounded-ui-sm", title)} />
                <SkeletonBlock className={cx("h-2 rounded-ui-sm", detail)} />
              </div>
            </div>
          );
        })}
      </SkeletonGroup>
    );
  if (type === "card")
    return (
      <SkeletonGroup label={label} className={mergeClasses("flex gap-4", className)}>
        {times(count ?? 2, (index) => (
          <div key={index} className="flex min-w-0 flex-1 flex-col gap-3">
            <SkeletonBlock className="h-24 rounded-ui-lg" />
            <SkeletonBlock className="h-3 w-24 rounded-ui-sm" />
            <SkeletonBlock className="h-2 w-16 rounded-ui-sm" />
          </div>
        ))}
      </SkeletonGroup>
    );
  if (type === "detail")
    return (
      <SkeletonGroup label={label} className={mergeClasses("flex flex-col gap-4", className)}>
        <div className="flex items-center gap-3">
          <SkeletonBlock className="size-10 rounded-ui-md" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <SkeletonBlock className="h-4 w-35 rounded-ui-sm" />
            <SkeletonBlock className="h-2 w-22 rounded-ui-sm" />
          </div>
        </div>
        <SkeletonBlock className="h-20 rounded-ui-md" />
      </SkeletonGroup>
    );
  return (
    <SkeletonGroup label={label} className={mergeClasses("flex flex-col gap-3", className)}>
      <SkeletonBlock className="h-5 w-40 rounded-ui-sm" />
      <SkeletonBlock className="h-3 rounded-ui-sm" />
      <SkeletonBlock className="h-3 rounded-ui-sm" />
      <SkeletonBlock className="h-3 w-50 rounded-ui-sm" />
    </SkeletonGroup>
  );
}
