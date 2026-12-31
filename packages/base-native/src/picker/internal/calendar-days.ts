import { dayNumber } from "../date";

// 日历里能算的部分：每一天是什么状态、点了以后选中什么。不引用会在 Node 里加载不了的包，test/ 里直接测。

/** 只选了开始、还没选结束时，没有 end。只选一天时两个是同一天 */
export type CalendarRange = { start: Date; end?: Date };

export type DayState =
  | "default"
  | "selected"
  | "in-range"
  | "range-start"
  | "range-end"
  | "disabled"
  /** 上个月和下个月的，也能选 */
  | "outside";

export type DayLimits = {
  min?: Date;
  max?: Date;
  isDisabled?: (day: Date) => boolean;
};

export function isSelectable(day: Date, { min, max, isDisabled }: DayLimits): boolean {
  return (
    !(min && dayNumber(day) < dayNumber(min)) &&
    !(max && dayNumber(day) > dayNumber(max)) &&
    !isDisabled?.(day)
  );
}

/** month 是正在看的那个月里的任意一天。选中的和范围里的盖过禁用 */
export function dayState(
  day: Date,
  { start, end, month, ...limits }: DayLimits & { start?: Date; end?: Date; month: Date },
): DayState {
  const at = dayNumber(day);
  if (start) {
    const from = dayNumber(start);
    const to = end ? dayNumber(end) : from;
    if (at === from || at === to) {
      return from === to ? "selected" : at === from ? "range-start" : "range-end";
    }
    if (at > from && at < to) return "in-range";
  }
  if (!isSelectable(day, limits)) return "disabled";
  return day.getMonth() === month.getMonth() ? "default" : "outside";
}

/** 先点开始日，再点结束日；第三次点、点了开始以前的日子，都重新开始 */
export function nextRange(range: CalendarRange | undefined, day: Date): CalendarRange {
  if (range && !range.end && dayNumber(day) >= dayNumber(range.start)) {
    return { start: range.start, end: day };
  }
  return { start: day };
}
