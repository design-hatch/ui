import { useState } from "react";
import {
  type CalendarRange,
  type DayLimits,
  type DayState,
  dayState,
  isSelectable,
  nextRange,
} from "./internal/calendar-days";
import { dayNumber, startOfMonth, weeksOf } from "./date";

export type { CalendarRange, DayState } from "./internal/calendar-days";

export type CalendarOptions = DayLimits & {
  /** 今天是哪天，默认用手机上的 */
  today?: Date;
} & (
    | {
        /** 选一天，不传就是它 */
        mode?: "single";
        /** 选中的那天，没选过不用传 */
        value?: Date;
        /** 选了一天时调用，参数是那天的零点 */
        onValueChange?: (value: Date) => void;
      }
    | {
        /** 选一段：先点开始日，再点结束日 */
        mode: "range";
        /** 选中的一段，没选过不用传 */
        value?: CalendarRange;
        /** 点了开始日、结束日时各调用一次。只点了开始日时，参数里没有 end */
        onValueChange?: (value: CalendarRange) => void;
      }
  );

export type CalendarState = {
  /** 正在看的月份，1 日零点 */
  month: Date;
  /** 这个月的每一周，从周一开始，头尾用前后两个月补满 */
  weeks: Date[][];
  /** 这一天是不是今天 */
  isToday: (day: Date) => boolean;
  /** 这一天画成什么样，例如选中、在范围中间、禁用 */
  stateOf: (day: Date) => DayState;
  /** 这一天能不能选 */
  selectable: (day: Date) => boolean;
  /** 点了这一天，写在格子的 onPress 上 */
  choose: (day: Date) => void;
  /** 能不能往前、往后翻 */
  canPrevious: boolean;
  /** 能不能往后翻 */
  canNext: boolean;
  /** 翻几个月 */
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
    turn: (by) => setMonth(startOfMonth(month, by)),
  };
}
