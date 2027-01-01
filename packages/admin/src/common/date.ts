import { addDays, addMonths, type DateRange, endOfMonth, monthOf, today } from "@ui/base-web/date";

export * from "@ui/base-web/date";

/** 例如“2026 年 12 月” */
export function monthTitle(month: string): string {
  const [year, own] = month.split("-").map(Number);
  return `${year} 年 ${own} 月`;
}

export type RangePreset = { label: string; range: DateRange };

/** 范围面板左侧的快捷项。本月、本季度算到今天为止 */
export function rangePresets(now = today()): RangePreset[] {
  const month = monthOf(now);
  const last = addMonths(month, -1);
  const [, own = 1] = month.split("-").map(Number);
  return [
    { label: "今天", range: { from: now, to: now } },
    { label: "近 7 天", range: { from: addDays(now, -6), to: now } },
    { label: "近 30 天", range: { from: addDays(now, -29), to: now } },
    { label: "本月", range: { from: `${month}-01`, to: now } },
    { label: "上月", range: { from: `${last}-01`, to: endOfMonth(last) } },
    { label: "本季度", range: { from: `${addMonths(month, -((own - 1) % 3))}-01`, to: now } },
  ];
}
