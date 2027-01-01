import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import { Card } from "@ui/admin/card";
import { cx, mergeClasses } from "@ui/admin/lib";
import { SkeletonBlock, SkeletonGroup } from "@ui/admin/skeleton";
import { Sparkline } from "@ui/admin/sparkline";
import { Stat, type StatProps } from "@ui/admin/stat";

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

type Props = Pick<StatProps, "label" | "value" | "unit" | "help"> & {
  trend?: StatTrend;
  /** 和什么比，例如“比上月”。没有对比时写“更新于 14:30” */
  note?: string;
  /** 右边的迷你图，只看走势 */
  points?: readonly (number | null)[];
  loading?: boolean;
  className?: string;
};

/** 统计卡 StatCard：Card 里放一个 Stat，一张卡只讲一个数。变化写清和什么比 */
export const StatCard = ({
  label,
  trend,
  note,
  points,
  loading = false,
  className,
  ...stat
}: Props) => (
  <Card className={mergeClasses("min-h-31.5", className)}>
    {loading ? (
      <SkeletonGroup
        label={`正在加载${label}`}
        className="flex flex-1 flex-col justify-center gap-2"
      >
        <SkeletonBlock className="h-3.5 w-18 rounded-ui-sm" />
        <SkeletonBlock className="h-7 w-32 rounded-ui-sm" />
        <SkeletonBlock className="h-3.5 w-26 rounded-ui-sm" />
      </SkeletonGroup>
    ) : (
      <Stat
        {...stat}
        label={label}
        trailing={points && <Sparkline points={points} />}
        footer={
          (trend || note) && (
            <>
              {trend && <Trend {...trend} />}
              {note}
            </>
          )
        }
      />
    )}
  </Card>
);

function Trend({ direction, tone, value }: StatTrend) {
  const { icon: Arrow, spoken, tone: usual } = DIRECTIONS[direction];
  return (
    <span className={cx("flex items-center gap-1 font-ui-medium", TONES[tone ?? usual])}>
      <Arrow size={14} className="shrink-0" />
      {spoken && <span className="sr-only">{spoken}</span>}
      {value}
    </span>
  );
}
