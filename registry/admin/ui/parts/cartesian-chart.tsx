"use client";

import { type ReactNode, useState } from "react";
import {
  DefaultZIndexes,
  Tooltip,
  usePlotArea,
  useXAxisScale,
  useYAxisScale,
  XAxis,
  YAxis,
  ZIndexLayer,
} from "recharts";
import {
  type ChartBaseProps,
  ChartFrame,
  type ChartSeries,
  ChartTable,
  keepFocusAway,
  NONE,
  seriesColors,
} from "@/components/ui/chart-parts";
import {
  formatCompact,
  formatNumber,
  niceTicks,
  numberOf,
  textWidth,
  visibleTicks,
} from "@/components/ui/parts/chart-scale";
import { ChartTooltip } from "@/components/ui/chart-tooltip";
import { cx } from "@/components/ui/lib";

// 有横轴、纵轴的图表共用的部分。
// Recharts 只用来换算位置、画线和柱、接鼠标和键盘；文字和网格照设计稿自己画，不用它默认的样子

/** 横轴上的一个值 */
export type ChartX = string | number;

export type CartesianProps = ChartBaseProps & {
  /** 一行一个对象，从左到右。某一处没有数值就传 null，线会断开 */
  data: readonly object[];
  /** 横轴用数据里的哪个键 */
  xKey: string;
  /** 画哪几个系列。按顺序取颜色 */
  series: readonly ChartSeries[];
  /** 隐藏了哪几个系列，和图例的 hidden 用同一个 */
  hidden?: readonly string[];
  /** 纵轴刻度怎么写，默认 9K */
  formatTick?: (value: number) => string;
  /** 横轴的文字，默认原样写 */
  formatX?: (x: ChartX) => string;
  /** 提示框的标题，默认和横轴一样。横轴写“12 月”时，这里可以写“2026-12” */
  formatTitle?: (x: ChartX) => string;
};

/** 一行数据：v0、v1 是各个系列的值。换成自己的键名，原来的键里有点号也不会被 Recharts 当成路径 */
type Row = { index: number } & Record<string, number | null>;

export type PlotSeries = {
  key: string;
  name: string;
  color: string;
  /** Recharts 里的键 */
  field: string;
  hidden: boolean;
};

/** 上下左右各留多少，照设计稿：右 8，上 10，下面放横轴文字 */
const EDGE = { top: 10, right: 8, bottom: 26 };
/** 纵轴的文字到网格之间 */
const AXIS_GAP = 8;

export type UseCartesianParams = {
  /** 叠起来，纵轴按合计算 */
  stacked?: boolean;
  /** 最高处要写数值，上面多留一点 */
  label?: boolean;
};

/** 整理数据、算刻度，几种图都从这里开始 */
export function useCartesian(
  {
    data,
    xKey,
    series,
    hidden = [],
    height = 260,
    formatValue = formatNumber,
    formatTick = formatCompact,
    formatX = String,
    formatTitle = formatX,
  }: CartesianProps,
  { stacked = false, label = false }: UseCartesianParams = {},
) {
  const colors = seriesColors(series);
  const allPlots = series.map(({ key, name }, index): PlotSeries => ({
    key,
    name,
    color: colors[index] ?? "",
    field: `v${index}`,
    hidden: hidden.includes(key),
  }));
  const plots = allPlots.filter((plot) => !plot.hidden);
  const rows = data.map((item, index) => {
    const row: Row = { index };
    for (const { key, field } of plots) row[field] = numberOf(item, key);
    return row;
  });
  const values = rows.flatMap((row) => plots.map(({ field }) => row[field] ?? null));
  const numbers = values.filter((value) => value !== null);
  // 正的往上叠，负的往下叠
  const sums = rows.flatMap((row) => {
    const own = plots.map(({ field }) => row[field] ?? 0);
    const sum = (sign: 1 | -1) =>
      own.filter((value) => value * sign > 0).reduce((total, value) => total + value, 0);
    return [sum(1), sum(-1)];
  });
  const ticks = niceTicks(
    stacked ? sums : numbers,
    label ? 18 / Math.max(1, height - EDGE.top - EDGE.bottom) : 0,
  );
  const xs = data.map((item) => (item as Record<string, unknown>)[xKey] as ChartX);
  const left = Math.max(44, ...ticks.map((tick) => textWidth(formatTick(tick)) + AXIS_GAP));
  return {
    /** 现在显示的系列 */
    plots,
    /**
     * 连隐藏的一起。画的时候用它，隐藏的写 hide：Recharts 按加进来的先后排，
     * 拿掉再放回来会排到最后，柱子换了位置，叠着的换了上下
     */
    allPlots,
    rows,
    ticks,
    height,
    isEmpty: numbers.length === 0,
    formatValue,
    tickTexts: ticks.map(formatTick),
    xTexts: xs.map(formatX),
    titles: xs.map(formatTitle),
    margin: { ...EDGE, left },
  };
}

export type Cartesian = ReturnType<typeof useCartesian>;

/** 写在 Recharts 图表上的属性 */
export const plotProps = ({ rows, margin }: Cartesian, label: string) => ({
  data: rows,
  margin,
  responsive: true,
  style: { width: "100%", height: "100%" },
  role: "img",
  "aria-label": label,
});

export type CartesianFrameProps = Pick<
  ChartBaseProps,
  "label" | "loading" | "empty" | "className"
> & {
  chart: Cartesian;
  /** 不用 Recharts 画的，内容多时跟着长高 */
  grow?: boolean;
  children: ReactNode;
};

export function CartesianFrame({
  chart,
  label,
  loading,
  empty,
  grow = false,
  className,
  children,
}: CartesianFrameProps) {
  const { plots, rows, titles, formatValue } = chart;
  return (
    <ChartFrame
      label={label}
      loading={loading}
      empty={empty}
      className={className}
      height={chart.height}
      grow={grow}
      isEmpty={chart.isEmpty}
      table={
        <ChartTable
          label={label}
          columns={["", ...plots.map(({ name }) => name)]}
          rows={rows.map((row, index) => [
            titles[index] ?? "",
            ...plots.map(({ field }) => valueText(row[field], formatValue)),
          ])}
        />
      }
    >
      {grow ? children : <Plot>{children}</Plot>}
    </ChartFrame>
  );
}

/** Recharts 图的外框。Esc 先收起提示框，再按一次才轮到外面的弹层；鼠标再动、再按方向键时重新出现 */
function Plot({ children }: { children: ReactNode }) {
  const [closed, setClosed] = useState(false);
  const show = () => setClosed(false);
  return (
    <div
      onMouseDown={keepFocusAway}
      onPointerMove={show}
      onBlur={show}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return show();
        if (closed || !event.currentTarget.querySelector("[data-chart-tip]")) return;
        event.stopPropagation();
        setClosed(true);
      }}
      className={cx("size-full", surfaceFocus, closed && tipHidden)}
    >
      {children}
    </div>
  );
}

const tipHidden =
  "[&_.recharts-active-dot]:hidden [&_.recharts-tooltip-cursor]:hidden [&_.recharts-tooltip-wrapper]:hidden";

/** 焦点停在 Recharts 自己的 svg 上，类名写不上去，从外面写 */
const surfaceFocus =
  "[&_.recharts-surface]:rounded-ui-sm [&_.recharts-surface]:focus-visible:outline-2 [&_.recharts-surface]:focus-visible:outline-offset-2 [&_.recharts-surface]:focus-visible:outline-ui-border-focus";

const valueText = (value: number | null | undefined, format: (value: number) => string) =>
  value === null || value === undefined ? NONE : format(value);

/** 坐标轴、网格和文字，放在 Recharts 图表里 */
export function Axes({ chart }: { chart: Cartesian }) {
  const { ticks } = chart;
  return (
    <>
      <XAxis dataKey="index" hide />
      <YAxis domain={[ticks[0] ?? 0, ticks.at(-1) ?? 1]} niceTicks="none" hide />
      <Grid chart={chart} />
    </>
  );
}

function Grid({ chart: { ticks, tickTexts, xTexts, margin } }: { chart: Cartesian }) {
  const area = usePlotArea();
  const x = useXAxisScale();
  const y = useYAxisScale();
  if (!area || !x || !y) return null;
  const right = area.x + area.width + margin.right;
  const at = (index: number) => x(index, { position: "middle" }) ?? 0;
  const band = xTexts.length > 1 ? Math.abs(at(1) - at(0)) : area.width;
  return (
    <ZIndexLayer zIndex={DefaultZIndexes.grid}>
      {ticks.map((tick, index) => {
        const top = Math.round(y(tick) ?? 0);
        return (
          <g key={tick}>
            <rect
              x={area.x}
              y={top}
              width={area.width}
              height={1}
              className={tick === 0 ? "fill-ui-border-default" : "fill-ui-border-subtle"}
            />
            <text
              x={area.x - AXIS_GAP}
              y={top}
              textAnchor="end"
              dominantBaseline="central"
              className="fill-ui-text-tertiary font-ui-number text-ui-xs forced-colors:fill-[CanvasText]"
            >
              {tickTexts[index]}
            </text>
          </g>
        );
      })}
      {visibleTicks(xTexts, band).map((index) => {
        const text = xTexts[index] ?? "";
        const half = textWidth(text) / 2;
        return (
          <text
            key={index}
            // 两头的字不超出图的边
            x={Math.max(half, Math.min(at(index), right - half))}
            y={area.y + area.height + 15}
            textAnchor="middle"
            dominantBaseline="central"
            className="fill-ui-text-tertiary text-ui-xs forced-colors:fill-[CanvasText]"
          >
            {text}
          </text>
        );
      })}
    </ZIndexLayer>
  );
}

/**
 * 跟着鼠标和键盘走的提示框，返回 Recharts 的 Tooltip。它会留在图里面，靠边时自己换边。
 * 左右方向键由 Recharts 接，Esc 由外框接
 */
export function Hover({ chart, bar = false }: { chart: Cartesian; bar?: boolean }) {
  const { plots, rows, titles, formatValue } = chart;
  return (
    <Tooltip
      offset={12}
      // 紧跟着鼠标，不滑过去
      isAnimationActive={false}
      // 没有数值的也要列出来
      filterNull={false}
      cursor={
        bar
          ? { fill: "var(--color-ui-bg-hover)", stroke: "none" }
          : { stroke: "var(--color-ui-border-strong)", strokeWidth: 1 }
      }
      wrapperStyle={{ zIndex: 10 }}
      content={({ active, label }) => {
        const index = Number(label);
        const row = active && label !== undefined ? rows[index] : undefined;
        if (!row) return null;
        return (
          <div aria-hidden data-chart-tip>
            <ChartTooltip
              title={titles[index] ?? ""}
              items={plots.map(({ key, name, color, field }) => ({
                key,
                name,
                color,
                value: valueText(row[field], formatValue),
              }))}
            />
          </div>
        );
      }}
    />
  );
}

/** 线上的圆点：外面 10，带一圈底色，压在线上也看得清 */
export const DOT = { r: 4, strokeWidth: 2, stroke: "var(--color-ui-bg-surface)" };

/** 一条线最后一个有数值的点 */
export function lastPoint(rows: Cartesian["rows"], field: string) {
  const row = rows.findLast((item) => item[field] !== null && item[field] !== undefined);
  return row && { index: row.index, value: row[field] ?? 0 };
}

/** 两边都断开的点，连不成线，要单独画出来 */
export const isAlone = (rows: Cartesian["rows"], field: string, index: number) =>
  typeof rows[index]?.[field] === "number" &&
  typeof rows[index - 1]?.[field] !== "number" &&
  typeof rows[index + 1]?.[field] !== "number";
