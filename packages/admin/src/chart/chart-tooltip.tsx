import { Swatch } from "../common/chart-parts.tsx";
import { mergeClasses } from "../common/lib.ts";

export type ChartTooltipProps = {
  /** 这一刻是什么时候、哪一类，例如“2026-12” */
  title: string;
  /** 一行一个系列 */
  items: readonly {
    key: string;
    name: string;
    /** 排好格式的数值 */
    value: string;
    /** 和图上一样的颜色，用 var(--color-ui-chart-1) 这样的主题变量。不传就没有色块 */
    color?: string;
  }[];
  className?: string;
};

/**
 * 图表提示框 ChartTooltip：列出这一刻所有系列的数值。
 * 这里的图表已经带着它，自己另画图表时才单独用；跟着鼠标走由图表负责
 */
export function ChartTooltip({ title, items, className }: ChartTooltipProps) {
  return (
    <div
      className={mergeClasses(
        "flex w-max max-w-70 min-w-40 flex-col gap-1.5 rounded-ui-md bg-ui-bg-raised ground-ui-raised p-3 shadow-ui-lg forced-colors:border",
        className,
      )}
    >
      <p className="text-ui-xs break-words text-ui-text-secondary">{title}</p>
      {items.map(({ key, name, value, color }) => (
        <div key={key} className="flex items-center gap-2">
          {color && <Swatch color={color} />}
          <span className="min-w-0 flex-1 truncate text-ui-xs text-ui-text-secondary">{name}</span>
          <span className="shrink-0 font-ui-number text-ui-sm font-ui-semibold text-ui-text-primary">
            {value}
          </span>
        </div>
      ))}
    </div>
  );
}
