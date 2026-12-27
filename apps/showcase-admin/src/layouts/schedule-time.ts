// 日程怎么排进月历和时间格，不碰界面，测试直接加载这个文件。
// 日期的加减都用 date.ts 里现成的，测试不认得 @/components/ui，所以写成相对路径
import {
  addDays,
  addMonths,
  dateOf,
  daysIn,
  endOfMonth,
  monthOf,
  monthTitle,
} from "../../../../registry/admin/ui/common/date.ts";

/**
 * 从什么时候到什么时候。定了时间的写 2026-12-23 14:00；全天的只写日期，结束那天算在里面。
 * 两头是同一种写法
 */
export type Span = { start: string; end: string };
export type ScheduleView = "month" | "week" | "day";

/** 时间格里一小时多高，单位像素。正好一分钟 1 像素 */
export const HOUR = 60;
const DAY = 24 * 60;
/** 拖动时按几分钟对齐 */
const STEP = 15;

/* 日期 */

const NAMES = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"] as const;
/** 从周一数起，周一是 0 */
const weekdayOf = (day: string) => (dateOf(day).getDay() + 6) % 7;
export const weekdayName = (day: string) => NAMES[weekdayOf(day)] ?? "";

/** 这一天所在的一周，从周一到周日 */
export function weekOf(day: string): string[] {
  const monday = addDays(day, -weekdayOf(day));
  return NAMES.map((_name, index) => addDays(monday, index));
}

/** 这个月要画的几周，前后补上别的月份的几天 */
export function weeksOf(month: string): string[][] {
  const weeks: string[][] = [];
  const last = endOfMonth(month);
  for (let day = `${month}-01`; ; day = addDays(day, 7)) {
    const week = weekOf(day);
    if ((week[0] ?? "") > last) return weeks;
    weeks.push(week);
  }
}

/** 往前、往后一段。1 月 31 日的下个月是 2 月的最后一天 */
export function turn(view: ScheduleView, day: string, step: number): string {
  if (view !== "month") return addDays(day, view === "week" ? step * 7 : step);
  const month = addMonths(monthOf(day), step);
  const last = endOfMonth(month);
  const same = `${month}-${day.slice(8)}`;
  return same < last ? same : last;
}

const parts = (day: string) => {
  const [year = 0, month = 0, date = 0] = day.split("-").map(Number);
  return { year, month, date };
};
/** 12 月 23 日 */
export const dayName = (day: string) => {
  const { month, date } = parts(day);
  return `${month} 月 ${date} 日`;
};

/** 工具带上的标题。一周跨了月、跨了年，后一半把不一样的写出来 */
export function viewTitle(view: ScheduleView, day: string): string {
  if (view === "month") return monthTitle(monthOf(day));
  const { year } = parts(day);
  if (view === "day") return `${year} 年 ${dayName(day)} ${weekdayName(day)}`;
  const week = weekOf(day);
  const [first = day, last = day] = [week[0], week[6]];
  const [from, to] = [parts(first), parts(last)];
  const start = `${from.year} 年 ${from.month} 月 ${from.date}`;
  if (from.year !== to.year) return `${start} 日 – ${to.year} 年 ${dayName(last)}`;
  if (from.month !== to.month) return `${start} 日 – ${dayName(last)}`;
  return `${start}–${to.date} 日`;
}

/* 时间。一天里的时间按分钟算，14:30 是 870 */

export const minutesOf = (time: string) => {
  const [hour = 0, minute = 0] = time.slice(-5).split(":").map(Number);
  return hour * 60 + minute;
};
const pad = (value: number) => String(value).padStart(2, "0");
/** 从 day 的 0 点数起过了几分钟。超过一天的、负的，算到前后几天里 */
export function timeAt(day: string, minutes: number): string {
  const days = Math.floor(minutes / DAY);
  const rest = minutes - days * DAY;
  return `${addDays(day, days)} ${pad(Math.floor(rest / 60))}:${pad(rest % 60)}`;
}
const dayPart = (time: string) => time.slice(0, 10);
/** from 到 to 有几分钟 */
const minutesBetween = (from: string, to: string) =>
  (daysIn({ from: dayPart(from), to: dayPart(to) }) - 1) * DAY + minutesOf(to) - minutesOf(from);

export const isAllDay = ({ start }: Span) => start.length === 10;
/** 占到哪一天。正好在 0 点结束的，不占后一天 */
export const lastDay = (span: Span) => {
  const day = dayPart(span.end);
  return !isAllDay(span) && span.end.endsWith("00:00") && day > dayPart(span.start)
    ? addDays(day, -1)
    : day;
};
export const isOn = (span: Span, day: string) => dayPart(span.start) <= day && day <= lastDay(span);

/** 月历里那一行前面写什么：几点开始。跨天的，后面几天写到几点，整天都占着的写“全天” */
export function timeOn(span: Span, day: string): string {
  if (isAllDay(span)) return "全天";
  if (dayPart(span.start) === day) return span.start.slice(11);
  return lastDay(span) > day || dayPart(span.end) > day ? "全天" : `至 ${span.end.slice(11)}`;
}

/** 14:00–15:00；跨天的把日期也写上 */
export function timeText(span: Span): string {
  const [from, to] = [dayPart(span.start), dayPart(span.end)];
  if (isAllDay(span)) return from === to ? "全天" : `${dayName(from)} – ${dayName(to)}，全天`;
  const [start, end] = [span.start.slice(11), span.end.slice(11)];
  return lastDay(span) === from
    ? `${start}–${end}`
    : `${dayName(from)} ${start} – ${dayName(to)} ${end}`;
}

/** 先从早到晚排定了时间的，再排全天的 */
export const inOrder = <Item extends Span>(items: readonly Item[]): Item[] =>
  items.toSorted(
    (a, b) =>
      Number(isAllDay(a)) - Number(isAllDay(b)) ||
      a.start.localeCompare(b.start) ||
      b.end.localeCompare(a.end),
  );

/* 排进格子 */

/** 几分钟画多高 */
export const pixelsAt = (minutes: number) => (minutes / 60) * HOUR;

export type Block<Item> = {
  item: Item;
  /** 这一天里从几分到几分 */
  from: number;
  to: number;
  /** 同一时间有几件时并排：一共几份，自己是第几份，从 0 数起 */
  column: number;
  columns: number;
};

/** 一天里定了时间的几件。时间有重叠的连成一组，组里平分宽度 */
export function blocksOf<Item extends Span>(items: readonly Item[], day: string): Block<Item>[] {
  const blocks = inOrder(items.filter((item) => !isAllDay(item) && isOn(item, day))).map(
    (item) => ({
      item,
      from: dayPart(item.start) < day ? 0 : minutesOf(item.start),
      to: dayPart(item.end) > day ? DAY : minutesOf(item.end),
      column: 0,
      columns: 1,
    }),
  );
  let group: Block<Item>[] = [];
  /** 每一份排到了几分 */
  let ends: number[] = [];
  for (const block of blocks.toSorted((a, b) => a.from - b.from || b.to - a.to)) {
    // 和前面的都不重叠，前面那一组就排完了
    if (ends.every((end) => end <= block.from)) {
      group = [];
      ends = [];
    }
    const free = ends.findIndex((end) => end <= block.from);
    block.column = free < 0 ? ends.length : free;
    ends[block.column] = block.to;
    group.push(block);
    for (const one of group) one.columns = ends.length;
  }
  return blocks;
}

export type Bar<Item> = {
  item: Item;
  /** 从第几天开始，占几天，在第几行 */
  first: number;
  length: number;
  lane: number;
};

/** 全天的几件排成横条，连着的几天是一条。不重叠的排在同一行 */
export function barsOf<Item extends Span>(
  items: readonly Item[],
  days: readonly string[],
): Bar<Item>[] {
  const [from = "", to = ""] = [days[0], days.at(-1)];
  const ends: string[] = [];
  return items
    .filter((item) => isAllDay(item) && item.start <= to && item.end >= from)
    .toSorted((a, b) => a.start.localeCompare(b.start) || b.end.localeCompare(a.end))
    .map((item) => {
      const start = item.start > from ? item.start : from;
      const end = item.end < to ? item.end : to;
      const free = ends.findIndex((last) => last < start);
      const lane = free < 0 ? ends.length : free;
      ends[lane] = end;
      return {
        item,
        first: daysIn({ from, to: start }) - 1,
        length: daysIn({ from: start, to: end }),
        lane,
      };
    });
}

/** 打开时从几分开始看：平时是 8 点，那样看不到现在的时间时，让它露在中间 */
export function openAt(now: number, height: number): number {
  const usual = 8 * 60;
  const visible = (height / HOUR) * 60;
  if (now >= usual && now <= usual + visible - 60) return usual;
  const top = Math.floor((now - visible / 2) / 60) * 60;
  return Math.min(Math.max(top, 0), Math.max(DAY - visible, 0));
}

/* 填写 */

/** 换成全天，占的还是那几天 */
export const toAllDay = (span: Span): Span => ({
  start: dayPart(span.start),
  end: lastDay(span),
});

/** 换成定了时间的，clock 是几点到几点。到 0 点的，是最后一天结束的那个 0 点 */
export const toTimed = ({ start, end }: Span, clock: { from: string; to: string }): Span => ({
  start: `${start} ${clock.from}`,
  end: `${clock.to === "00:00" ? addDays(end, 1) : end} ${clock.to}`,
});

/** 点“新建日程”时先填上的一小时：看得见今天就从接下来的半点或整点开始，不然是那一段的头一天 10 点 */
export function nextSlot(days: readonly string[], now: string): Span {
  const today = dayPart(now);
  const day = days.includes(today) ? today : (days[0] ?? today);
  const from = day === today ? Math.ceil((minutesOf(now) + 1) / 30) * 30 : 10 * 60;
  return { start: timeAt(day, from), end: timeAt(day, from + 60) };
}

/* 拖动 */

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
const snap = (minutes: number) => Math.round(minutes / STEP) * STEP;
/** 时间格里从上往下 y 像素是几分，出了格子的算在边上 */
export const minutesAt = (y: number) => clamp((y / HOUR) * 60, 0, DAY);

/** 在一天里从 a 拖到 b，往上拖也行，至少一格 */
export function drawn(day: string, a: number, b: number): Span {
  const from = Math.min(snap(Math.min(a, b)), DAY - STEP);
  const to = Math.max(snap(Math.max(a, b)), from + STEP);
  return { start: timeAt(day, from), end: timeAt(day, to) };
}

/** 在空着的地方点一下：从这半个小时开始，一个小时 */
export function slotAt(day: string, minutes: number): Span {
  const from = Math.min(Math.floor(minutes / 30) * 30, DAY - 60);
  return { start: timeAt(day, from), end: timeAt(day, from + 60) };
}

/** 换一个开始时间，长短不变 */
export function startAt(span: Span, start: string): Span {
  if (isAllDay(span))
    return { start, end: addDays(start, daysIn({ from: span.start, to: span.end }) - 1) };
  return {
    start,
    end: timeAt(dayPart(start), minutesOf(start) + minutesBetween(span.start, span.end)),
  };
}

/** day 的 minutes 处离 span 的开头几分钟。跨天的，抓着后一天的那半块时会超过一天 */
export const minutesInto = ({ start }: Span, day: string, minutes: number) =>
  (daysIn({ from: dayPart(start), to: day }) - 1) * DAY + minutes - minutesOf(start);

/**
 * 整块拖到从 day 的 minutes 处开始。原来不跨天的，拖了也不跨天；
 * 跨天的，minutes 小于 0 时从前面的一天开始
 */
export function movedTo(span: Span, day: string, minutes: number): Span {
  const length = minutesBetween(span.start, span.end);
  const inside = lastDay(span) === dayPart(span.start);
  const from = inside ? clamp(snap(minutes), 0, DAY - length) : Math.min(snap(minutes), DAY - STEP);
  return startAt(span, timeAt(day, from));
}

/** 拖下边，拖到 day 的 minutes 处结束。至少留一格 */
export function endedAt(span: Span, day: string, minutes: number): Span {
  const end = timeAt(day, snap(minutes));
  const shortest = timeAt(dayPart(span.start), minutesOf(span.start) + STEP);
  return { start: span.start, end: end > shortest ? end : shortest };
}
