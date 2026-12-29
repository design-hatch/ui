"use client";

import {
  DefaultZIndexes,
  LineChart as BaseLineChart,
  Line,
  usePlotArea,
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
} from "@/components/ui/parts/cartesian-chart";
import { spreadLabels, textWidth } from "@/components/ui/parts/chart-scale";

export type LineChartProps = CartesianProps;

/**
 * 折线图 LineChart：看随时间的变化。最多 4 条线，多了就分成几张小图。
 * 只在线尾写数值，其余看提示框。两条以上要配图例，放在卡片的标题行里
 */
export function LineChart(props: LineChartProps) {
  const chart = useCartesian(props, { label: true });
  const { allPlots, rows } = chart;
  return (
    <CartesianFrame {...props} chart={chart}>
      <BaseLineChart {...plotProps(chart, props.label)}>
        <Axes chart={chart} />
        {allPlots.map(({ key, name, field, color, hidden }) => (
          <Line
            key={key}
            hide={hidden}
            name={name}
            dataKey={field}
            type="linear"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            // 后台里数据常常刷新，不做入场动画，直接换
            isAnimationActive={false}
            dot={({ index, cx, cy }) =>
              isAlone(rows, field, index) ? (
                <circle key={index} cx={cx} cy={cy} {...DOT} fill={color} />
              ) : null
            }
            activeDot={{ ...DOT, fill: color }}
          />
        ))}
        <LineEnds chart={chart} />
        <Hover chart={chart} />
      </BaseLineChart>
    </CartesianFrame>
  );
}

/** 每条线最后一点的圆点和数值 */
function LineEnds({ chart: { plots, rows, formatValue, margin } }: { chart: Cartesian }) {
  const area = usePlotArea();
  const x = useXAxisScale();
  const y = useYAxisScale();
  if (!area || !x || !y) return null;
  const ends = plots.flatMap(({ key, field, color }) => {
    const last = lastPoint(rows, field);
    if (!last) return [];
    const before = rows[last.index - 1]?.[field];
    return {
      key,
      color,
      text: formatValue(last.value),
      falling: typeof before === "number" && before > last.value,
      cx: x(last.index, { position: "middle" }) ?? 0,
      cy: y(last.value) ?? 0,
    };
  });
  const labels = spreadLabels(
    ends.map(({ cy }) => cy),
    { top: 8, bottom: area.y + area.height - 8, falling: ends[0]?.falling },
  );
  const right = area.x + area.width + margin.right;
  return (
    <ZIndexLayer zIndex={DefaultZIndexes.scatter}>
      {ends.map(({ key, color, text, cx, cy }, index) => (
        <g key={key}>
          <circle cx={cx} cy={cy} {...DOT} fill={color} />
          <text
            // 点在最右边时和图的右边对齐，线提前断了时，字对着点
            x={Math.max(textWidth(text), Math.min(cx + textWidth(text) / 2, right))}
            y={labels[index]}
            textAnchor="end"
            dominantBaseline="central"
            // 描一圈底色，压到线上也看得清
            className="fill-ui-text-primary stroke-ui-bg-surface stroke-3 font-ui-number text-ui-xs font-semibold [paint-order:stroke] forced-colors:fill-[CanvasText] forced-colors:stroke-[Canvas]"
          >
            {text}
          </text>
        </g>
      ))}
    </ZIndexLayer>
  );
}
