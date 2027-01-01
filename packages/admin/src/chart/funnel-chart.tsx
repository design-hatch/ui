import { ArrowDown } from "lucide-react";
import { type ChartBaseProps, ChartFrame } from "../common/chart-frame.tsx";
import { NONE } from "../parts/chart-parts.tsx";
import { formatNumber, formatPercent, sliceValue } from "../parts/chart-scale.ts";
import { SkeletonBlock, SkeletonGroup } from "../feedback/skeleton.tsx";

export type FunnelStep = {
  key: string;
  name: string;
  value: number;
};

export type FunnelChartProps = ChartBaseProps & {
  /** 一步一个，从第一步到最后一步 */
  data: readonly FunnelStep[];
  /** 两步之间，转化率前面的字 */
  rateLabel?: string;
};

/** 漏斗图 FunnelChart：看每一步留下多少。每一步写数量，两步之间写比上一步的转化率 */
export function FunnelChart({
  data,
  rateLabel = "转化",
  label,
  formatValue = formatNumber,
  loading,
  empty,
  height = 260,
  className,
}: FunnelChartProps) {
  const values = data.map(sliceValue);
  // 一般第一步最多。后面的更多时也不超出去
  const max = Math.max(0, ...values);
  return (
    <ChartFrame
      {...{ label, loading, empty, height, className }}
      grow
      isEmpty={data.length === 0}
      skeleton={<FunnelSkeleton label={label} />}
    >
      {/* 数量和转化率都写着，读屏直接念，不用另备数据表 */}
      <ol
        aria-label={label}
        className="flex flex-col justify-center gap-1.5"
        style={{ minHeight: height }}
      >
        {data.map(({ key, name }, index) => {
          const value = values[index] ?? 0;
          return (
            <li key={key} className="flex flex-col gap-1.5">
              {index > 0 && (
                <span className="flex items-center gap-1 text-ui-xs text-ui-text-secondary">
                  <ArrowDown size={12} className="shrink-0 text-ui-text-tertiary" />
                  {rateLabel} {formatPercent(value, values[index - 1] ?? 0) ?? NONE}
                </span>
              )}
              <div className="flex flex-col gap-1">
                <div className="flex justify-between gap-3 text-ui-sm text-ui-text-primary">
                  <span title={name} className="min-w-0 truncate font-ui-medium">
                    {name}
                  </span>
                  <span className="shrink-0 font-ui-number font-ui-semibold">
                    {formatValue(value)}
                  </span>
                </div>
                <div className="h-3 overflow-hidden rounded-ui-sm bg-ui-bg-sunken forced-colors:border">
                  {value > 0 && (
                    <div
                      // 再少也看得见一点
                      className="h-full min-w-0.5 rounded-ui-sm bg-ui-chart-1 forced-colors:forced-color-adjust-none"
                      style={{ width: `${(value / max) * 100}%` }}
                    />
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </ChartFrame>
  );
}

const FunnelSkeleton = ({ label }: { label: string }) => (
  <SkeletonGroup
    label={`正在加载${label}`}
    className="flex size-full flex-col justify-center gap-8"
  >
    {[0, 1, 2, 3].map((index) => (
      <span key={index} className="flex flex-col gap-1.5">
        <SkeletonBlock className="h-3.5 w-16 rounded-ui-sm" />
        <SkeletonBlock className="h-3 rounded-ui-sm" />
      </span>
    ))}
  </SkeletonGroup>
);
