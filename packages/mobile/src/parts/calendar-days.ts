/*
 * 日历里的一天能不能选、画成什么样，点了以后选中的一段怎么变。
 *
 * 只有计算，不引用会在 Node 里加载不了的包，所以 test/ 里能直接测。
 */

import { dayNumber } from "@ui/base-native/date";

/** 只选了开始、还没选结束时，没有 end。只选一天时两个是同一天 */
export type CalendarRange = {
  /** 开始的那天 */
  start: Date;
  /** 结束的那天，还没选时没有 */
  end?: Date;
};

/**
 * 日历里的一天画成什么样。选中的和范围里的盖过禁用
 *
 * - `default`：平时，能选
 * - `selected`：选中的那天。只选了开始日，或者开始和结束是同一天时也是它
 * - `in-range`：在开始日和结束日中间
 * - `range-start`：一段里开始的那天
 * - `range-end`：一段里结束的那天
 * - `disabled`：不能选
 * - `outside`：上个月和下个月的，也能选
 */
export type DayState =
  "default" | "selected" | "in-range" | "range-start" | "range-end" | "disabled" | "outside";

export type DayLimits = {
  /** 最早能选哪天，这天也能选。不传就不限 */
  min?: Date;
  /** 最晚能选哪天，这天也能选。不传就不限 */
  max?: Date;
  /** 单独禁用某些日子，返回真就不能选 */
  isDisabled?: (day: Date) => boolean;
};

export function isSelectable(day: Date, { min, max, isDisabled }: DayLimits): boolean {
  return (
    !(min && dayNumber(day) < dayNumber(min)) &&
    !(max && dayNumber(day) > dayNumber(max)) &&
    !isDisabled?.(day)
  );
}

export type DayStateParams = DayLimits & {
  /** 选中的那天，选一段时是开始日 */
  start?: Date;
  /** 结束日，只选一天时不传 */
  end?: Date;
  /** 正在看的那个月里的任意一天 */
  month: Date;
};

/** month 是正在看的那个月里的任意一天。选中的和范围里的盖过禁用 */
export function dayState(day: Date, { start, end, month, ...limits }: DayStateParams): DayState {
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
