"use client";

import { Pie, PieChart } from "recharts";
import { type ChartBaseProps, ChartFrame } from "../common/chart-frame.tsx";
import {
  ChartTable,
  FIRST_COLOR,
  OTHER_COLOR,
  plotFocus,
  seriesColors,
  Swatch,
  useActiveMark,
} from "../parts/chart-parts.tsx";
import {
  foldSlices,
  formatCompact,
  formatNumber,
  formatPercent,
  sliceValue,
  tidy,
} from "../parts/chart-scale.ts";
import { ChartTip } from "../parts/chart-tip.tsx";
import { cx, mergeClasses } from "../common/lib.ts";
import { SkeletonBlock, SkeletonGroup } from "../feedback/skeleton.tsx";

export type DonutItem = {
  key: string;
  name: string;
  value: number;
  /** 本来就是“其他”，用灰色排在最后 */
  other?: boolean;
};

type LegendDonut = ChartBaseProps & {
  /** 看占比，旁边列出名称和百分比 */
  type?: "legend";
  /** 一项一块。超过 5 块时，留下最大的 4 块，其余并进“其他” */
  data: readonly DonutItem[];
  /** 正中合计上面的小字 */
  totalName?: string;
  /** 正中的合计怎么写，最多放得下 10 个字符。默认和 formatValue 一样，太长时写成 9.86B */
  formatTotal?: (total: number) => string;
};

type RingDonut = Pick<ChartBaseProps, "label" | "loading" | "className"> & {
  /** 只有一个环，看完成了多少 */
  type: "ring";
  /** 0 到 100。超过 100 时环画满，数字照实写 */
  value: number;
  /** 数字下面的小字，例如“本月目标” */
  caption?: string;
};

export type DonutChartProps = LegendDonut | RingDonut;

/** 环形图 DonutChart：看占比，要比较大小时改用横向柱状图 */
export const DonutChart = (props: DonutChartProps) =>
  props.type === "ring" ? <Ring {...props} /> : <Donut {...props} />;

const SIZE = 144;
const CENTER = SIZE / 2;
const INNER = 48;

function Donut({
  data,
  totalName = "合计",
  label,
  formatValue = formatNumber,
  formatTotal = (total) => {
    const text = formatValue(total);
    return text.length > 10 ? formatCompact(total) : text;
  },
  loading,
  empty,
  height = 260,
  className,
}: LegendDonut) {
  const { shown, rest } = foldSlices(data);
  const colors = seriesColors(shown);
  const slices = [
    ...shown.map((item, index) => ({
      key: item.key,
      name: item.name,
      value: sliceValue(item),
      fill: colors[index] ?? OTHER_COLOR,
    })),
    ...(rest === null
      ? []
      : [
          {
            // 不用“其他”，数据里可能正好有一项叫这个
            key: "__other",
            name: data.find(({ other }) => other)?.name ?? "其他",
            value: rest,
            fill: OTHER_COLOR,
          },
        ]),
  ];
  const total = tidy(slices.reduce((sum, { value }) => sum + value, 0));
  const percent = (value: number) => formatPercent(value, total) ?? "0%";
  const { active, setActive, box, plot } = useActiveMark(slices.length);
  const slice = active === null ? undefined : slices[active];
  const totalText = formatTotal(total);
  return (
    <ChartFrame
      {...{ label, loading, empty, height, className }}
      grow
      isEmpty={data.length === 0}
      skeleton={<DonutSkeleton label={label} />}
      table={
        <ChartTable
          label={label}
          columns={["", "数值", "占比"]}
          rows={slices.map(({ name, value }) => [name, formatValue(value), percent(value)])}
        />
      }
    >
      <div
        className="flex flex-wrap content-center items-center gap-6"
        style={{ minHeight: height }}
      >
        <div
          role="img"
          aria-label={label}
          {...plot}
          className={cx(
            "relative shrink-0 rounded-ui-full",
            plotFocus,
            // 全是 0 的那圈底色很淡，高对比度下看不出来
            total <= 0 &&
              "forced-colors:[&_path]:fill-[CanvasText] forced-colors:[&_path]:opacity-30",
          )}
          style={{ width: SIZE, height: SIZE }}
        >
          <PieChart
            width={SIZE}
            height={SIZE}
            margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
            // 键盘由外框接：Recharts 的只认左右，读到的也是默认的提示框
            accessibilityLayer={false}
          >
            <Pie
              // 全是 0 时画一个空的环
              data={total > 0 ? slices : [{ value: 1, fill: "var(--color-ui-bg-sunken)" }]}
              dataKey="value"
              innerRadius={INNER}
              outerRadius={CENTER}
              startAngle={90}
              endAngle={-270}
              stroke="var(--ui-ground)"
              // 只有一块时不描，不然正上方会有一条缝
              strokeWidth={slices.filter(({ value }) => value > 0).length > 1 ? 2 : 0}
              rootTabIndex={-1}
              isAnimationActive={false}
              onMouseEnter={(_, index) => total > 0 && setActive(index)}
              onClick={(_, index) => total > 0 && setActive(index)}
            />
          </PieChart>
          <span className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-ui-xs text-ui-text-secondary">{totalName}</span>
            <span
              className={cx(
                "font-ui-number font-ui-semibold text-ui-text-primary",
                // 位数多时小一号，不压到环上
                totalText.length > 7 ? "text-ui-md" : "text-ui-2xl",
              )}
            >
              {totalText}
            </span>
          </span>
        </div>
        {/* 数据表里都有，读屏不用再念一遍 */}
        <ul aria-hidden className="flex min-w-32 flex-1 flex-col gap-3 text-ui-sm">
          {slices.map(({ key, name, value, fill }) => (
            <li key={key} className="flex items-center gap-2">
              <Swatch color={fill} />
              <span title={name} className="min-w-0 flex-1 truncate text-ui-text-secondary">
                {name}
              </span>
              <span className="shrink-0 font-ui-number font-ui-medium text-ui-text-primary">
                {percent(value)}
              </span>
            </li>
          ))}
        </ul>
      </div>
      {slice && box && (
        <ChartTip
          {...placeOf(
            box,
            slices.map(({ value }) => value),
            active ?? 0,
          )}
          onClose={() => setActive(null)}
          title={percent(slice.value)}
          items={[{ ...slice, color: slice.fill, value: formatValue(slice.value) }]}
        />
      )}
    </ChartFrame>
  );
}

/** 提示框贴着一块扇形环的正中，上半圈的往上、下半圈的往下，不盖住中间的合计 */
function placeOf(box: HTMLElement, values: readonly number[], index: number) {
  const total = values.reduce((sum, value) => sum + value, 0) || 1;
  const before = values.slice(0, index).reduce((sum, value) => sum + value, 0);
  const angle = ((before + (values[index] ?? 0) / 2) / total) * Math.PI * 2;
  const radius = (INNER + CENTER) / 2;
  return {
    side: Math.cos(angle) < 0 ? ("bottom" as const) : ("top" as const),
    anchor: {
      contextElement: box,
      getBoundingClientRect: () => {
        const { left, top } = box.getBoundingClientRect();
        return new DOMRect(
          left + CENTER + Math.sin(angle) * radius,
          top + CENTER - Math.cos(angle) * radius,
          0,
          0,
        );
      },
    },
  };
}

const DonutSkeleton = ({ label }: { label: string }) => (
  <SkeletonGroup label={`正在加载${label}`} className="flex size-full items-center gap-6">
    <SkeletonBlock className="size-36 rounded-ui-full" />
    <span className="flex min-w-0 flex-1 flex-col gap-4.5">
      {[0, 1, 2, 3, 4].map((index) => (
        <SkeletonBlock key={index} className="h-3.5 rounded-ui-sm" />
      ))}
    </span>
  </SkeletonGroup>
);

/** 环宽是半径的 20% */
const RING = { cx: 72, cy: 72, r: 64.8, strokeWidth: 14.4, pathLength: 100 };

function Ring({ value, caption, label, loading, className }: RingDonut) {
  const now = Number.isFinite(value) ? Math.max(0, value) : 0;
  // 差一点到顶的不写成 100%，和旁边列出来的百分比一样
  const text = formatPercent(now, 100);
  if (loading)
    return (
      <SkeletonGroup label={`正在加载${label}`} className={mergeClasses("size-40 p-2", className)}>
        <SkeletonBlock className="size-36 rounded-ui-full" />
      </SkeletonGroup>
    );
  return (
    <div
      role="img"
      aria-label={`${label}，${text}`}
      className={mergeClasses(
        "relative flex size-40 shrink-0 flex-col items-center justify-center",
        className,
      )}
    >
      <svg viewBox="0 0 144 144" fill="none" className="absolute inset-2 -rotate-90">
        <circle
          {...RING}
          className="stroke-ui-bg-sunken forced-colors:stroke-[CanvasText] forced-colors:opacity-30"
        />
        {/* 满了就画整圈，不然接头的地方有一条细缝 */}
        {now > 0 && (
          <circle
            {...RING}
            stroke={FIRST_COLOR}
            strokeDasharray={now < 100 ? `${now} 100` : undefined}
          />
        )}
      </svg>
      <span className="font-ui-number text-ui-3xl font-ui-semibold text-ui-text-primary">
        {text}
      </span>
      {caption && (
        <span className="max-w-24 truncate text-ui-xs text-ui-text-secondary">{caption}</span>
      )}
    </div>
  );
}
