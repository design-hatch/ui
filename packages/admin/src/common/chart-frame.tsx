"use client";

import { Inbox } from "lucide-react";
import type { ReactNode } from "react";
import { PageState } from "../feedback/page-state.tsx";
import { SkeletonBlock, SkeletonGroup } from "../feedback/skeleton.tsx";
import { cx, mergeClasses } from "./lib.ts";

/** 图表颜色的编号，对应设计里的 chart-1 到 chart-8 */
export type ChartColor = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type ChartSeries = {
  /** 数据里的键 */
  key: string;
  /** 图例和提示框里的名字 */
  name: string;
  /** 默认按顺序取，跳过别的系列传过的。只在同一个系列要在几张图里保持同色时才传 */
  color?: ChartColor;
};

/** 每种图表都有的参数 */
export type ChartBaseProps = {
  /** 读屏念的名称，写清是什么，例如“近 12 个月的访问量” */
  label: string;
  /** 提示框、图上和数据表里的数值怎么写，默认 9,860 */
  formatValue?: (value: number) => string;
  /** 第一次加载时传 true，换成骨架屏。之后更新数据不用传，图会直接换 */
  loading?: boolean;
  /** 没有数据时显示什么，默认写“还没有数据”。加载失败时传 size 是 sm 的 PageState，带上重试 */
  empty?: ReactNode;
  /** 图的高度 */
  height?: number;
  className?: string;
};

export type ChartFrameProps = Pick<ChartBaseProps, "label" | "loading" | "empty" | "className"> & {
  isEmpty: boolean;
  height: number;
  /** 内容多时跟着长高 */
  grow?: boolean;
  /** 和内容一样形状的骨架，默认是一排柱子 */
  skeleton?: ReactNode;
  /** 看不见的数据表 */
  table?: ReactNode;
  children: ReactNode;
};

/** 图表的外框：加载中、没有数据、有数据三种样子，高度都一样，换的时候不会跳 */
export function ChartFrame({
  label,
  loading = false,
  isEmpty,
  empty,
  height,
  grow = false,
  skeleton,
  table,
  className,
  children,
}: ChartFrameProps) {
  return (
    <div
      // relative：不然看不见的数据表会把页面撑高
      className={mergeClasses("relative w-full min-w-0", className)}
      style={grow ? { minHeight: height } : { height }}
    >
      {loading ? (
        <div className="flex flex-col justify-end overflow-hidden" style={{ height }}>
          {skeleton ?? <BarsSkeleton label={`正在加载${label}`} />}
        </div>
      ) : isEmpty ? (
        <div className="flex flex-col items-center justify-center" style={{ minHeight: height }}>
          {empty ?? (
            <PageState size="sm" icon={Inbox} title="还没有数据" message="有了数据会显示在这里。" />
          )}
        </div>
      ) : (
        <>
          {children}
          {table}
        </>
      )}
    </div>
  );
}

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

const BarsSkeleton = ({ label }: { label: string }) => (
  <SkeletonGroup label={label} className="flex h-50 items-end gap-4 px-2">
    {BARS.map((height, index) => (
      <SkeletonBlock key={index} className={cx("min-w-0 flex-1 rounded-ui-sm", height)} />
    ))}
  </SkeletonGroup>
);
