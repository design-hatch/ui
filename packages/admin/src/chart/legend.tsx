"use client";

import { type ChartSeries } from "../common/chart-frame.tsx";
import { Swatch, seriesColors } from "../parts/chart-parts.tsx";
import { cx, focusOuter, mergeClasses } from "../common/lib.ts";

export type LegendProps = {
  /** 和图表传同一份 series，颜色才对得上 */
  items: readonly (ChartSeries & {
    /** 写在右边的数值，例如 36%。只有竖着排时显示 */
    value?: string;
  })[];
  /** vertical 竖着排，能带数值 */
  type?: "horizontal" | "vertical";
  /** 隐藏了哪几个系列，写它们的 key。和图表的 hidden 用同一个 */
  hidden?: readonly string[];
  /** 传了才能点。点一下隐藏或显示，至少留一个 */
  onHiddenChange?: (hidden: string[]) => void;
  /** 读屏念的名称 */
  label?: string;
  className?: string;
};

/** 图例 Legend：两个以上的系列必须有。放在卡片的标题行里 */
export function Legend({
  items,
  type = "horizontal",
  hidden = [],
  onHiddenChange,
  label = "图例",
  className,
}: LegendProps) {
  const vertical = type === "vertical";
  const colors = seriesColors(items);
  const shown = items.filter(({ key }) => !hidden.includes(key));
  return (
    <ul
      aria-label={label}
      className={mergeClasses(
        "flex min-w-0 text-ui-xs",
        vertical ? "w-44 flex-col gap-2" : "flex-wrap items-center gap-x-4 gap-y-1",
        className,
      )}
    >
      {items.map(({ key, name, value }, index) => {
        const off = hidden.includes(key);
        const row = cx(
          "flex max-w-full min-w-0 items-center gap-2",
          vertical && "w-full",
          // 只淡化里面的，焦点描边不跟着变淡
          off && "*:opacity-40",
        );
        const content = (
          <>
            <span className="flex min-w-0 flex-1 items-center gap-1.5 transition-opacity duration-ui-fast">
              <Swatch color={colors[index]} />
              <span className="truncate text-ui-text-secondary">{name}</span>
            </span>
            {vertical && value !== undefined && (
              <span className="shrink-0 font-ui-number font-ui-medium text-ui-text-primary transition-opacity duration-ui-fast">
                {value}
              </span>
            )}
          </>
        );
        // 最后一个显示着的不能再藏，不然图是空的
        const locked = !off && shown.length <= 1;
        return (
          <li key={key} className="flex min-w-0">
            {onHiddenChange ? (
              <button
                type="button"
                aria-label={`显示${name}${vertical && value !== undefined ? `，${value}` : ""}`}
                aria-pressed={!off}
                aria-disabled={locked || undefined}
                onClick={() => {
                  if (off) onHiddenChange(hidden.filter((item) => item !== key));
                  else if (!locked) onHiddenChange([...hidden, key]);
                }}
                className={cx(
                  row,
                  // 点按的范围往外扩一点
                  "relative rounded-ui-xs text-left after:absolute after:-inset-1 focus-visible:outline-offset-2",
                  focusOuter,
                )}
              >
                {content}
              </button>
            ) : (
              <span className={row}>{content}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
