import {
  addDays,
  type DateLimits,
  type DateRange,
  type DateType as AnyDateType,
  endOfMonth,
  monthOf,
  today,
} from "@ui/base-web/date";

export * from "@ui/base-web/date";

/** 桌面端没有只选月份的 */
export type DateType = Exclude<AnyDateType, "month">;

/** 日历的标题，例如“2026年12月” */
export function monthTitle(month: string): string {
  const [year, own] = month.split("-").map(Number);
  return `${year}年${own}月`;
}

/** 哪些日子、哪些分钟能选，日历和日期框都收 */
export type CalendarBase = DateLimits & {
  /** 单独几天不能选，例如周末。选一段时只管头和尾，中间可以跨过去 */
  isDateDisabled?: (day: string) => boolean;
  /** 分钟隔几分一档，默认 5。其他分钟在日期框里直接写 */
  minuteStep?: number;
  /** 选的一段和常用范围都不一样时，左侧亮着的字 */
  customLabel?: string;
  /** 只选时间时，两列上面的字 */
  hourLabel?: string;
  minuteLabel?: string;
};

export type RangePreset = { label: string; range: DateRange };

/** 选范围时左侧的常用范围。本月是整个月，还没到的日子也算，用来筛选和排日程都对 */
export function rangePresets(now = today()): RangePreset[] {
  const month = monthOf(now);
  return [
    { label: "今天", range: { from: now, to: now } },
    { label: "最近 7 天", range: { from: addDays(now, -6), to: now } },
    { label: "最近 30 天", range: { from: addDays(now, -29), to: now } },
    { label: "本月", range: { from: `${month}-01`, to: endOfMonth(month) } },
  ];
}
