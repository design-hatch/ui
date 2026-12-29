"use client";

import { useEffect, useState } from "react";
import {
  type ChartBaseProps,
  ChartFrame,
  ChartTable,
  FIRST_COLOR,
  NONE,
  plotFocus,
  useActiveMark,
} from "@/components/ui/chart-parts";
import {
  formatNumber,
  levelOf,
  numberOf,
  textWidth,
  visibleTicks,
} from "@/components/ui/parts/chart-scale";
import { ChartTip } from "@/components/ui/parts/chart-tip";
import { cx } from "@/components/ui/lib";
import { SkeletonBlock, SkeletonGroup } from "@/components/ui/skeleton";

export type HeatmapChartProps = ChartBaseProps & {
  /** 一行一个对象，从上到下，例如周一到周日。没有数值的传 null，那一格空着 */
  data: readonly object[];
  /** 行名用数据里的哪个键 */
  rowKey: string;
  /** 从左到右有哪几列，key 是数据里的键 */
  columns: readonly { key: string; name: string }[];
  /** 数值是什么，写在提示框里，例如“访问量” */
  valueName: string;
  /** 提示框的标题，默认是行名和列名 */
  formatTitle?: (row: string, column: string) => string;
  /** 刻度两头的字 */
  scaleNames?: readonly [low: string, high: string];
};

/** 由浅到深 5 级 */
const LEVELS = ["opacity-8", "opacity-25", "opacity-45", "opacity-70", "opacity-100"];

/** 热力图 HeatmapChart：看规律出现在什么时候，例如一周里哪几个小时最忙 */
export function HeatmapChart({
  data,
  rowKey,
  columns,
  valueName,
  formatTitle = (row, column) => `${row} ${column}`,
  scaleNames: [low, high] = ["少", "多"],
  label,
  formatValue = formatNumber,
  loading,
  empty,
  height = 260,
  className,
}: HeatmapChartProps) {
  const names = data.map((row) => String((row as Record<string, unknown>)[rowKey] ?? ""));
  const cells = data.map((row) => columns.map(({ key }) => numberOf(row, key)));
  const values = cells.flat().filter((value) => value !== null);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const text = (value: number | null | undefined) =>
    value === null || value === undefined ? NONE : formatValue(value);

  const { active, setActive, box, mark, plot } = useActiveMark(data.length, columns.length);
  const row = active === null ? 0 : Math.floor(active / columns.length);
  const column = active === null ? 0 : active % columns.length;

  // 格子窄了，列名隔几个写一个
  const [cellWidth, setCellWidth] = useState(0);
  const [nameWidth, setNameWidth] = useState(0);
  useEffect(() => {
    const cell = box?.querySelector<HTMLElement>("[data-mark]");
    const first = cell?.previousElementSibling;
    if (!cell || !first) return;
    const observer = new ResizeObserver(() => {
      setCellWidth(cell.getBoundingClientRect().width);
      setNameWidth(first.getBoundingClientRect().width);
    });
    observer.observe(cell);
    observer.observe(first);
    return () => observer.disconnect();
  }, [box, columns.length]);
  const written = new Set(
    visibleTicks(
      columns.map(({ name }) => name),
      cellWidth + 2,
    ),
  );

  return (
    <ChartFrame
      {...{ label, loading, empty, height, className }}
      grow
      isEmpty={values.length === 0}
      skeleton={<HeatmapSkeleton label={label} />}
      table={
        <ChartTable
          label={label}
          columns={["", ...columns.map(({ name }) => name)]}
          rows={cells.map((line, index) => [names[index] ?? "", ...line.map(text)])}
        />
      }
    >
      <div className="flex flex-col gap-3">
        <div
          role="img"
          aria-label={label}
          {...plot}
          // 列很多时在里面横着滚，行名留在左边
          className={cx("relative grid gap-0.5 overflow-x-auto rounded-ui-sm", plotFocus)}
          style={{
            gridTemplateColumns: `fit-content(30%) repeat(${columns.length}, minmax(8px, 1fr))`,
          }}
        >
          {cells.map((line, y) => (
            <div key={y} className="contents">
              <span className="sticky left-0 z-1 min-w-9 truncate bg-ui-bg-surface pr-2 text-right text-ui-xs/6.5 text-ui-text-tertiary">
                {names[y]}
              </span>
              {line.map((value, x) => {
                const index = y * columns.length + x;
                return (
                  <span
                    key={x}
                    data-mark={index}
                    // 用键盘往左移时，不停在固定的行名底下
                    style={{ scrollMarginLeft: nameWidth + 4 }}
                    onPointerEnter={() => setActive(index)}
                    onClick={() => setActive(index)}
                    className={cx(
                      "relative h-6.5 rounded-ui-sm",
                      value === null &&
                        "inset-ring inset-ring-ui-border-subtle forced-colors:border",
                      // 描在里面，挨着的格子不会盖住它
                      active === index &&
                        "after:absolute after:inset-0 after:rounded-[inherit] after:inset-ring-2 after:inset-ring-ui-text-primary forced-colors:after:border-2",
                    )}
                  >
                    {value !== null && (
                      <span
                        className={cx(
                          "block size-full rounded-[inherit] bg-ui-chart-1 forced-colors:forced-color-adjust-none",
                          LEVELS[levelOf(value, min, max)],
                        )}
                      />
                    )}
                  </span>
                );
              })}
            </div>
          ))}
          <span />
          {columns.map(({ key, name }, index) => (
            <span
              key={key}
              className={cx(
                "flex h-5.5 min-w-0 items-end",
                // 字比格子宽时，最后一个往左靠，不然会被裁掉
                index === columns.length - 1 && textWidth(name) > cellWidth
                  ? "justify-end"
                  : "justify-center",
              )}
            >
              {written.has(index) && (
                <span className="font-ui-number text-ui-xs whitespace-nowrap text-ui-text-tertiary">
                  {name}
                </span>
              )}
            </span>
          ))}
        </div>
        <div
          aria-hidden
          className="flex items-center justify-end gap-1.5 text-ui-xs text-ui-text-secondary"
        >
          {low}
          {LEVELS.map((level) => (
            <span
              key={level}
              className={cx(
                "h-3 w-5 rounded-ui-xs bg-ui-chart-1 forced-colors:forced-color-adjust-none",
                level,
              )}
            />
          ))}
          {high}
        </div>
      </div>
      {mark && (
        <ChartTip
          anchor={mark}
          onClose={() => setActive(null)}
          title={formatTitle(names[row] ?? "", columns[column]?.name ?? "")}
          items={[
            {
              key: "value",
              name: valueName,
              value: text(cells[row]?.[column]),
              color: FIRST_COLOR,
            },
          ]}
        />
      )}
    </ChartFrame>
  );
}

const HeatmapSkeleton = ({ label }: { label: string }) => (
  <SkeletonGroup label={`正在加载${label}`} className="flex size-full flex-col gap-0.5">
    {[0, 1, 2, 3, 4, 5, 6].map((index) => (
      <SkeletonBlock key={index} className="h-6.5 rounded-ui-sm" />
    ))}
  </SkeletonGroup>
);
