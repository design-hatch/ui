import type { ReactNode } from "react";
import { cx } from "../common/lib.ts";

type Shared = {
  /** 读屏念的字。一页有几块骨架时，只留一块念，其余传 false */
  label?: string | false;
  /** 只用来排布 */
  className?: string;
};

/** 骨架屏的外框，自己拼形状时用它包住几个 SkeletonBlock。读屏只念一次 label，里面的色块都跳过 */
export function SkeletonGroup({
  label = "正在加载",
  className,
  children,
}: Shared & { children: ReactNode }) {
  return (
    <div role={label ? "status" : undefined} className={cx("relative w-full", className)}>
      {label && <span className="sr-only">{label}</span>}
      {children}
    </div>
  );
}

/** 一个色块，1.5 秒明暗一次。大小由 className 给，照着真实内容写，例如 h-4 w-60 rounded-ui-full */
export const SkeletonBlock = ({ className }: { className: string }) => (
  <span
    aria-hidden
    className={cx(
      "block max-w-full shrink-0 animate-pulse bg-ui-border-subtle [animation-duration:1.5s] [animation-timing-function:linear] motion-reduce:animate-none forced-colors:border",
      className,
    )}
  />
);

export type SkeletonProps = Shared & {
  /** 和要出来的内容一样的形状：正文、内容卡片、列表、区块标题 */
  type?: "text" | "card" | "list" | "heading";
};

const Bar = ({ className }: { className: string }) => (
  <SkeletonBlock className={cx("rounded-ui-full", className)} />
);

/** 列表每行两条的宽度，长短不一才像真实内容 */
const ROWS = [
  ["w-45", "w-65"],
  ["w-39", "w-61"],
  ["w-33", "w-57"],
] as const;

/** 骨架屏 Skeleton：内容要等 1 秒以上时用，占满放它的地方，内容到了直接换。加载失败要换成整页状态，不要一直显示 */
export function Skeleton({ type = "text", label, className }: SkeletonProps) {
  if (type === "text")
    return (
      <SkeletonGroup label={label} className={cx("flex flex-col gap-3", className)}>
        <Bar className="h-4" />
        <Bar className="h-4" />
        <Bar className="h-4" />
        <Bar className="h-4 w-60" />
      </SkeletonGroup>
    );
  if (type === "card")
    return (
      <SkeletonGroup
        label={label}
        className={cx(
          "overflow-hidden rounded-ui-3xl ground-ui-surface bg-ui-bg-surface shadow-ui-sm forced-colors:border",
          className,
        )}
      >
        {/* 贴着卡片的边，高对比度下只在下面画一条线，不和卡片的边叠成两条 */}
        <SkeletonBlock className="aspect-video forced-colors:border-x-0 forced-colors:border-t-0" />
        <div className="flex flex-col gap-3 p-6">
          <Bar className="h-5 w-18" />
          <Bar className="h-5.5 w-70" />
          <Bar className="h-3.5" />
          <Bar className="h-3.5 w-50" />
        </div>
      </SkeletonGroup>
    );
  if (type === "list")
    return (
      <SkeletonGroup label={label} className={cx("flex flex-col gap-5", className)}>
        {ROWS.map(([title, note]) => (
          <div key={title} className="flex items-center gap-3">
            <Bar className="size-12" />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <Bar className={cx("h-4", title)} />
              <Bar className={cx("h-3.5", note)} />
            </div>
          </div>
        ))}
      </SkeletonGroup>
    );
  return (
    <SkeletonGroup label={label} className={cx("flex flex-col items-center gap-4", className)}>
      <Bar className="h-5 w-24" />
      <Bar className="h-9 w-80" />
      <Bar className="h-4.5 w-60" />
    </SkeletonGroup>
  );
}
