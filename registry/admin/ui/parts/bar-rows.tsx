"use client";

import { type Cartesian, CartesianFrame } from "@/components/ui/parts/cartesian-chart";
import { type ChartBaseProps, NONE, plotFocus, useActiveMark } from "@/components/ui/chart-parts";
import { textWidth, tidy } from "@/components/ui/parts/chart-scale";
import { ChartTip } from "@/components/ui/parts/chart-tip";
import { cx } from "@/components/ui/lib";

export type BarRowsProps = Pick<ChartBaseProps, "label" | "loading" | "empty" | "className"> & {
  chart: Cartesian;
  stacked: boolean;
};

/**
 * 横向的柱状图，一行一个类别。用 HTML 画，不用 Recharts：
 * 类别名放不下时能省略，行数多时能跟着长高
 */
export function BarRows({ chart, stacked, label, loading, empty, className }: BarRowsProps) {
  const { plots, rows, titles, xTexts, formatValue } = chart;
  const { active, setActive, mark, plot } = useActiveMark(rows.length);

  /** 一行里的几条，每条由一块或叠着的几块组成 */
  const bars = rows.map((row) => {
    const cells = plots.map(({ field, color }) => ({ color, value: row[field] ?? null }));
    if (!stacked)
      return cells.map(({ color, value }) => ({
        text: value === null ? NONE : formatValue(value),
        from: Math.min(0, value ?? 0),
        to: Math.max(0, value ?? 0),
        blocks: value ? [{ color, from: 0, to: value }] : [],
      }));
    let from = 0;
    let to = 0;
    const blocks = cells.flatMap(({ color, value }) => {
      if (!value) return [];
      const start = value > 0 ? to : from;
      if (value > 0) to += value;
      else from += value;
      return [{ color, from: start, to: start + value }];
    });
    const none = cells.every(({ value }) => value === null);
    return [{ text: none ? NONE : formatValue(tidy(to + from)), from, to, blocks }];
  });
  const all = bars.flat();
  const min = Math.min(0, ...all.map(({ from }) => from));
  const range = Math.max(0, ...all.map(({ to }) => to)) - min || 1;
  const percent = (value: number) => `${(value / range) * 100}%`;
  const reserve = Math.max(0, ...all.map(({ text }) => textWidth(text))) + 8;

  return (
    <CartesianFrame {...{ chart, label, loading, empty, className }} grow>
      <div
        role="img"
        aria-label={label}
        {...plot}
        className={cx(
          "grid grid-cols-[fit-content(40%)_minmax(0,1fr)] content-center gap-x-3 gap-y-4 rounded-ui-sm py-1.5",
          plotFocus,
        )}
        style={{ minHeight: chart.height }}
      >
        {bars.map((row, index) => (
          <div
            key={index}
            onPointerEnter={() => setActive(index)}
            onClick={() => setActive(index)}
            className={cx(
              "relative col-span-2 grid grid-cols-subgrid items-center",
              // 行和行之间也算在这一行里，鼠标往下移时提示框不会一闪一闪
              "after:absolute after:inset-x-0 after:-inset-y-2 after:rounded-ui-sm",
              active === index && "after:bg-ui-bg-hover",
            )}
          >
            <span className="min-w-12 truncate text-ui-sm text-ui-text-secondary">
              {xTexts[index]}
            </span>
            <div className="relative flex flex-col gap-0.5" style={{ marginRight: reserve }}>
              {min < 0 && (
                <span
                  className="absolute -inset-y-2 w-px bg-ui-border-default forced-colors:bg-[CanvasText]"
                  style={{ left: percent(-min) }}
                />
              )}
              {row.map(({ text, to, blocks }, line) => (
                <div key={line} data-mark={line === 0 ? index : undefined} className="relative h-5">
                  {blocks.map((block, order) => {
                    const negative = block.to < block.from;
                    const outer = !blocks
                      .slice(order + 1)
                      .some((next) => next.to < next.from === negative);
                    return (
                      <span
                        key={order}
                        className={cx(
                          "absolute inset-y-0 bg-clip-content forced-colors:forced-color-adjust-none",
                          outer && (negative ? "rounded-l-ui-sm" : "rounded-r-ui-sm"),
                          // 叠着的两块之间空出 2
                          block.from !== 0 && (negative ? "pr-0.5" : "pl-0.5"),
                        )}
                        style={{
                          left: percent(Math.min(block.from, block.to) - min),
                          width: percent(Math.abs(block.to - block.from)),
                          backgroundColor: block.color,
                        }}
                      />
                    );
                  })}
                  {/* 负数的数值写在 0 的右边，那里一定是空的 */}
                  <span
                    className="absolute inset-y-0 flex items-center pl-2 font-ui-number text-ui-xs font-medium whitespace-nowrap text-ui-text-primary"
                    style={{ left: percent(to - min) }}
                  >
                    {text}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      {active !== null && mark && (
        <ChartTip
          anchor={mark}
          onClose={() => setActive(null)}
          title={titles[active] ?? ""}
          items={plots.map(({ key, name, color, field }) => {
            const value = rows[active]?.[field] ?? null;
            return { key, name, color, value: value === null ? NONE : formatValue(value) };
          })}
        />
      )}
    </CartesianFrame>
  );
}
