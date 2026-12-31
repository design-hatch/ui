import { useState } from "react";
import { AccessibilityInfo } from "react-native";
import {
  type CalendarRange,
  type DayLimits,
  type DayState,
  dayState,
  isSelectable,
  nextRange,
} from "./internal/calendar-days";
import { dayNumber, formatMonth, startOfMonth, weeksOf } from "./date";

export type { CalendarRange, DayState } from "./internal/calendar-days";

export type CalendarOptions = DayLimits & {
  /** 今天是哪天，默认用手机上的 */
  today?: Date;
} & (
    | { mode?: "single"; value?: Date; onValueChange?: (value: Date) => void }
    | { mode: "range"; value?: CalendarRange; onValueChange?: (value: CalendarRange) => void }
  );

export type CalendarState = {
  /** 正在看的月份，1 日零点 */
  month: Date;
  /** 这个月的每一周，从周一开始，头尾用前后两个月补满 */
  weeks: Date[][];
  isToday: (day: Date) => boolean;
  stateOf: (day: Date) => DayState;
  selectable: (day: Date) => boolean;
  choose: (day: Date) => void;
  /** 能不能往前、往后翻 */
  canPrevious: boolean;
  canNext: boolean;
  /** 翻几个月，读屏念翻到的月份 */
  turn: (by: number) => void;
};

/** 日历看哪个月、能选哪天、点了选中什么。规格见 docs/mobile/behavior.md */
export function useCalendar(options: CalendarOptions): CalendarState {
  const { min, max, isDisabled } = options;
  const start = options.mode === "range" ? options.value?.start : options.value;
  const end = options.mode === "range" ? options.value?.end : options.value;
  const from = start && dayNumber(start);
  const to = end && dayNumber(end);

  const now = options.today ?? new Date();
  const [month, setMonth] = useState(() =>
    startOfMonth(start ?? (min && min > now ? min : max && max < now ? max : now)),
  );
  // 选中的变了就翻到它那个月
  const [seen, setSeen] = useState({ from, to });
  if (seen.from !== from || seen.to !== to) {
    setSeen({ from, to });
    const changed = seen.from !== from ? start : end;
    if (changed) setMonth(startOfMonth(changed));
  }

  const limits = { min, max, isDisabled };
  return {
    month,
    weeks: weeksOf(month),
    isToday: (day) => dayNumber(day) === dayNumber(now),
    stateOf: (day) => dayState(day, { ...limits, start, end, month }),
    selectable: (day) => isSelectable(day, limits),
    choose: (day) => {
      if (options.mode === "range") options.onValueChange?.(nextRange(options.value, day));
      else options.onValueChange?.(day);
    },
    canPrevious: !(min && dayNumber(month) <= dayNumber(min)),
    canNext: !(max && dayNumber(startOfMonth(month, 1)) > dayNumber(max)),
    turn: (by) => {
      const next = startOfMonth(month, by);
      setMonth(next);
      AccessibilityInfo.announceForAccessibility(formatMonth(next));
    },
  };
}
