export type StatHighlightsProps = {
  /** 两到四个。没有可靠来源的数字不要写 */
  items: readonly {
    /** 数字，例如“98.6” */
    value: string;
    /** 单位，例如“%”“小时” */
    unit?: string;
    /** 这是什么，例如“按时完成的任务” */
    name: string;
    /** 时间范围或来源，例如“2026 年全年” */
    note?: string;
  }[];
};

/** 数据亮点 StatHighlights：用几个数字说明效果，每个都写清楚范围。数字直接显示，不滚动计数 */
export function StatHighlights({ items }: StatHighlightsProps) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-6 rounded-ui-3xl ground-ui-surface bg-ui-bg-surface p-5 shadow-ui-sm ui-tablet:auto-cols-fr ui-tablet:grid-flow-col ui-tablet:grid-cols-none ui-tablet:gap-8 ui-tablet:p-10 forced-colors:border">
      {items.map(({ value, unit, name, note }) => (
        <div key={name} className="flex min-w-0 flex-col gap-1">
          <dt className="order-2 text-ui-lg font-ui-medium text-ui-text-primary">{name}</dt>
          <dd className="order-1 flex items-end gap-1 whitespace-nowrap text-ui-text-primary">
            <span className="font-ui-number text-ui-5xl leading-ui-tight font-ui-bold ui-tablet:text-ui-6xl">
              {value}
            </span>
            {unit && (
              <span className="pb-1 text-ui-xl leading-ui-snug font-ui-semibold ui-tablet:text-ui-3xl">
                {unit}
              </span>
            )}
          </dd>
          {note && <dd className="order-3 text-ui-sm text-ui-text-tertiary">{note}</dd>}
        </div>
      ))}
    </dl>
  );
}
