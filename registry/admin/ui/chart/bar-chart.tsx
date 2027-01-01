"use client";

import {
  Bar,
  BarChart as BaseBarChart,
  DefaultZIndexes,
  Rectangle,
  usePlotArea,
  useXAxisScale,
  useYAxisScale,
  ZIndexLayer,
} from "recharts";
import { BarRows } from "@/components/ui/parts/bar-rows";
import {
  Axes,
  type Cartesian,
  CartesianFrame,
  type CartesianProps,
  Hover,
  type PlotSeries,
  plotProps,
  useCartesian,
} from "@/components/ui/parts/cartesian-chart";
import { textWidth } from "@/components/ui/parts/chart-scale";

export type BarChartProps = CartesianProps & {
  /** 两个以上的系列怎么放：grouped 并排，比较各个系列；stacked 叠起来，看合计 */
  type?: "grouped" | "stacked";
  /** 横着画。类别名长或超过 8 个时用，数据先从大到小排好再传进来 */
  horizontal?: boolean;
};

/** 柱状图 BarChart：比较不同类别的大小，一律从 0 开始。两个以上的系列要配图例 */
export function BarChart({ type = "grouped", horizontal = false, ...props }: BarChartProps) {
  const single = props.series.length === 1;
  const stacked = type === "stacked" && !single;
  const chart = useCartesian(props, { stacked, label: single });
  if (horizontal) return <BarRows {...props} chart={chart} stacked={stacked} />;
  return (
    <CartesianFrame {...props} chart={chart}>
      <BaseBarChart
        {...plotProps(chart, props.label)}
        barGap={2}
        stackOffset={stacked ? "sign" : "none"}
      >
        <Axes chart={chart} />
        <Hover chart={chart} bar />
        {chart.allPlots.map((plot) => (
          <Bar
            key={plot.key}
            hide={plot.hidden}
            name={plot.name}
            dataKey={plot.field}
            stackId={stacked ? "all" : undefined}
            // 类别多、放不下时，Recharts 会自己收窄
            barSize={single || stacked ? 24 : 20}
            fill={plot.color}
            // 后台里数据常常刷新，不做入场动画，直接换
            isAnimationActive={false}
            shape={({ x, y, width, height, index }) => (
              <Column
                {...{ x, y, width, height }}
                fill={plot.color}
                {...(stacked ? stackEnds(chart, plot, index) : { base: true, end: true })}
              />
            )}
          />
        ))}
        {single && <MaxLabel chart={chart} />}
      </BaseBarChart>
    </CartesianFrame>
  );
}

/** 这一块在一叠里的位置：是不是挨着 0，是不是最外面。正的往上叠，负的往下叠，分开看 */
export function stackEnds({ plots, rows }: Cartesian, { field }: PlotSeries, index: number) {
  const row = rows[index];
  const sign = Math.sign(row?.[field] ?? 0);
  const same = plots.filter((plot) => Math.sign(row?.[plot.field] ?? 0) === sign);
  return { base: same[0]?.field === field, end: same.at(-1)?.field === field };
}

type ColumnProps = {
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;
  base: boolean;
  end: boolean;
};

/** 一根柱。负数的高也是负的，圆角在离 0 远的那一头 */
function Column({ x, y, width, height, fill, base, end }: ColumnProps) {
  // 叠着的两块之间空出 2，太矮的不留，免得看不见
  const gap = base || Math.abs(height) <= 3 ? 0 : Math.sign(height) * 2;
  return (
    <Rectangle
      x={x}
      y={y}
      width={width}
      height={height - gap}
      radius={end ? [4, 4, 0, 0] : 0}
      fill={fill}
    />
  );
}

/** 只有一个系列时，在最高的一根上写数值 */
function MaxLabel({ chart: { plots, rows, formatValue, margin } }: { chart: Cartesian }) {
  const area = usePlotArea();
  const x = useXAxisScale();
  const y = useYAxisScale();
  const field = plots[0]?.field ?? "";
  const max = Math.max(...rows.map((row) => row[field] ?? 0));
  if (!(max > 0) || !area || !x || !y) return null;
  const index = rows.findIndex((row) => row[field] === max);
  const text = formatValue(max);
  return (
    <ZIndexLayer zIndex={DefaultZIndexes.label}>
      <text
        // 最高的在最右边、数又很长时，往左收，不超出图的边
        x={Math.min(
          x(index, { position: "middle" }) ?? 0,
          area.x + area.width + margin.right - textWidth(text) / 2,
        )}
        y={(y(max) ?? 0) - 11}
        textAnchor="middle"
        dominantBaseline="central"
        className="pointer-events-none fill-ui-text-primary font-ui-number text-ui-xs font-semibold forced-colors:fill-[CanvasText]"
      >
        {text}
      </text>
    </ZIndexLayer>
  );
}
