"use client";

import {
  Area,
  AreaChart as BaseAreaChart,
  DefaultZIndexes,
  useXAxisScale,
  useYAxisScale,
  ZIndexLayer,
} from "recharts";
import {
  Axes,
  type Cartesian,
  CartesianFrame,
  type CartesianProps,
  DOT,
  Hover,
  isAlone,
  lastPoint,
  plotProps,
  useCartesian,
} from "@/components/ui/cartesian-chart";

export type AreaChartProps = CartesianProps;

/**
 * 面积图 AreaChart：强调总量的变化。两个以上的系列会叠起来，看的是合计；要比较单层就改用折线图。
 * 叠起来时要配图例，放在卡片的标题行里
 */
export function AreaChart(props: AreaChartProps) {
  // 隐藏到只剩一个时，还是按堆叠的样子画，不会忽然变一种
  const stacked = props.series.length > 1;
  const chart = useCartesian(props, { stacked, label: !stacked });
  const { plots, rows } = chart;
  return (
    <CartesianFrame {...props} chart={chart}>
      <BaseAreaChart {...plotProps(chart, props.label)}>
        <Axes chart={chart} />
        {plots.map(({ key, name, field, color }) => (
          <Area
            key={key}
            name={name}
            dataKey={field}
            stackId={stacked ? "all" : undefined}
            type="linear"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill={color}
            fillOpacity={stacked ? 0.18 : 0.12}
            // 后台里数据常常刷新，不做入场动画，直接换
            isAnimationActive={false}
            dot={
              !stacked &&
              (({ index, cx, cy }) =>
                isAlone(rows, field, index) ? (
                  <circle key={index} cx={cx} cy={cy} {...DOT} fill={color} />
                ) : null)
            }
            activeDot={{ ...DOT, fill: color }}
          />
        ))}
        {!stacked && <LastDot chart={chart} />}
        <Hover chart={chart} />
      </BaseAreaChart>
    </CartesianFrame>
  );
}

/** 单系列最后一点的圆点 */
function LastDot({ chart: { plots, rows } }: { chart: Cartesian }) {
  const x = useXAxisScale();
  const y = useYAxisScale();
  const [plot] = plots;
  const last = plot && lastPoint(rows, plot.field);
  if (!last || !x || !y) return null;
  return (
    <ZIndexLayer zIndex={DefaultZIndexes.scatter}>
      <circle
        cx={x(last.index, { position: "middle" })}
        cy={y(last.value)}
        {...DOT}
        fill={plot.color}
      />
    </ZIndexLayer>
  );
}
