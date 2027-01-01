"use client";

import { CircleQuestionMark, Minus, TrendingDown, TrendingUp } from "lucide-react";
import { useId } from "react";
import { FIRST_COLOR } from "../common/chart-parts.tsx";
import { cx, focusOuter, mergeClasses } from "../common/lib.ts";
import { SkeletonBlock, SkeletonGroup } from "../feedback/skeleton.tsx";
import { Tooltip } from "../feedback/tooltip.tsx";

const DIRECTIONS = {
  up: { icon: TrendingUp, spoken: "上升", tone: "good" },
  down: { icon: TrendingDown, spoken: "下降", tone: "bad" },
  flat: { icon: Minus, spoken: "", tone: "neutral" },
} as const;

const TONES = {
  good: "text-ui-success-text",
  bad: "text-ui-error-text",
  neutral: "text-ui-text-secondary",
};

export type StatTrend = {
  /** 方向，用箭头表示 */
  direction: keyof typeof DIRECTIONS;
  /** 是好事还是坏事，用颜色表示。默认上升是好、下降是坏；成本下降这类反过来的，传 good */
  tone?: keyof typeof TONES;
  /** 变了多少，不写正负号，例如“12.4%”。没有变化时写“持平” */
  value: string;
};

export type StatCardProps = {
  title: string;
  /** 排好格式的数值，例如“9,860” */
  value: string;
  unit?: string;
  /** 解释这个数怎么算的，悬停问号时出现 */
  help?: string;
  trend?: StatTrend;
  /** 和什么比，例如“比上月”。没有对比时写“更新于 14:30” */
  note?: string;
  /** 右边的迷你图，从早到晚的一串数值，只看走势。没有数值的传 null */
  points?: readonly (number | null)[];
  loading?: boolean;
  className?: string;
};

/** 统计卡 StatCard：一张卡只讲一个数。变化写清和什么比 */
export function StatCard({
  title,
  value,
  unit,
  help,
  trend,
  note,
  points,
  loading = false,
  className,
}: StatCardProps) {
  const id = useId();
  const box = mergeClasses(
    "min-h-31.5 min-w-0 rounded-ui-md bg-ui-bg-surface ground-ui-surface p-5 inset-ring inset-ring-ui-border-default forced-colors:border",
    className,
  );
  if (loading)
    return (
      <SkeletonGroup
        label={`正在加载${title}`}
        className={cx("flex flex-col justify-center gap-2", box)}
      >
        <SkeletonBlock className="h-3.5 w-18 rounded-ui-sm" />
        <SkeletonBlock className="h-7 w-32 rounded-ui-sm" />
        <SkeletonBlock className="h-3.5 w-26 rounded-ui-sm" />
      </SkeletonGroup>
    );
  const direction = trend && DIRECTIONS[trend.direction];
  const Arrow = direction?.icon;
  return (
    <div role="group" aria-labelledby={id} className={cx("flex flex-col gap-2", box)}>
      <div className="flex h-5 items-center gap-1">
        <p id={id} title={title} className="min-w-0 truncate text-ui-sm text-ui-text-secondary">
          {title}
        </p>
        {help && (
          <Tooltip label={help}>
            <button
              type="button"
              aria-label={`${title}的说明`}
              className={cx("shrink-0 rounded-ui-full text-ui-text-tertiary", focusOuter)}
            >
              <CircleQuestionMark size={14} />
            </button>
          </Tooltip>
        )}
      </div>
      <div className="flex h-8 items-center gap-3">
        <p className="flex shrink-0 items-center gap-1 whitespace-nowrap">
          <span className="font-ui-number text-ui-3xl/8 font-ui-semibold text-ui-text-primary">
            {value}
          </span>
          {unit && <span className="text-ui-sm text-ui-text-secondary">{unit}</span>}
        </p>
        {/* 数字要写全，位置不够时先缩短迷你图 */}
        {points && <Sparkline points={points} />}
      </div>
      {(trend || note) && (
        <p className="flex min-h-4.5 flex-wrap items-center gap-x-1 text-ui-xs text-ui-text-secondary">
          {trend && direction && Arrow && (
            <span
              className={cx(
                "flex items-center gap-1 font-ui-medium",
                TONES[trend.tone ?? direction.tone],
              )}
            >
              <Arrow size={14} className="shrink-0" />
              {direction.spoken && <span className="sr-only">{direction.spoken}</span>}
              {trend.value}
            </span>
          )}
          {note}
        </p>
      )}
    </div>
  );
}

const WIDTH = 88;
const HEIGHT = 32;

/** 只看走势，不标数值，所以读屏跳过。纵向撑满，不从 0 开始 */
function Sparkline({ points }: { points: readonly (number | null)[] }) {
  const known = points.flatMap((value, index) =>
    value !== null && Number.isFinite(value) ? [{ index, value }] : [],
  );
  if (known.length < 2) return null;
  const values = known.map(({ value }) => value);
  const min = Math.min(...values);
  const range = Math.max(...values) - min;
  const place = ({ index, value }: { index: number; value: number }) =>
    `${(index / (points.length - 1)) * WIDTH} ${
      // 上下各空一点，放得下线宽。全都一样时画在中间
      range > 0 ? 28 - ((value - min) / range) * 24 : HEIGHT / 2
    }`;
  const line = `M${known.map(place).join("L")}`;
  const x = (index: number) => (index / (points.length - 1)) * WIDTH;
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      className="ml-auto h-8 w-22 min-w-0 shrink overflow-visible"
    >
      <path
        d={`${line}L${x(known.at(-1)?.index ?? 0)} ${HEIGHT}L${x(known[0]?.index ?? 0)} ${HEIGHT}Z`}
        fill={FIRST_COLOR}
        opacity={0.12}
      />
      <path
        d={line}
        fill="none"
        stroke={FIRST_COLOR}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
