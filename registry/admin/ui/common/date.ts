export type DateRange = {
  /** 开始那一天 */
  from: string;
  /** 结束那一天，算在里面 */
  to: string;
};
export type DateType = "date" | "datetime" | "month" | "time";

// 日期面板、日期框、高级筛选共用的计算。
//
// 日期一律用字符串：日期 2026-12-26，日期和时间 2026-12-26 14:30，月份 2026-12，时间 14:30。
// 它就是日历上的那一天、墙上钟的那个时间，不带时区，存下来、发给接口、换台电脑打开都不会变成前一天。
// 要换成某个时刻时，由页面自己决定按哪个时区。同一种写法之间直接用 < 和 > 比先后。

const pad = (value: number, length = 2) => String(value).padStart(length, "0");
const join = (year: number, month: number, day: number) =>
  `${pad(year, 4)}-${pad(month)}-${pad(day)}`;

/** 取出年、月、日。月份从 1 开始 */
function split(day: string): [number, number, number] {
  const [year = 0, month = 1, date = 1] = day.split("-").map(Number);
  return [year, month, date];
}

/** 这台电脑上看到的是哪一天 */
export const dayOf = (date: Date) => join(date.getFullYear(), date.getMonth() + 1, date.getDate());

/** 换成这台电脑时区里这一天的开头，只给要 Date 的日历库用 */
export function dateOf(day: string): Date {
  const [year, month, date] = split(day);
  return new Date(year, month - 1, date);
}

export const today = () => dayOf(new Date());

/** 现在的时间，例如 14:30 */
export function nowTime(): string {
  const now = new Date();
  return `${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

/** 2026-12-26 是 2026-12，2026-12-26 14:30 也是 */
export const monthOf = (value: string) => value.slice(0, 7);

// 加减都在 UTC 里算：那里没有夏令时，每天都是 24 小时
const utc = (day: string) => {
  const [year, month, date] = split(day);
  return Date.UTC(year, month - 1, date);
};
const fromUtc = (time: number) => {
  const date = new Date(time);
  return join(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
};
const DAY = 86_400_000;

/** 几天以后，负数往前 */
export const addDays = (day: string, count: number) => fromUtc(utc(day) + count * DAY);

/** 从头到尾一共几天，两头都算 */
export const daysIn = ({ from, to }: DateRange) => (utc(to) - utc(from)) / DAY + 1;

/** 几个月以后，写法是 2026-12，负数往前 */
export function addMonths(month: string, count: number): string {
  const [year, own] = split(month);
  const total = year * 12 + own - 1 + count;
  return `${pad(Math.floor(total / 12), 4)}-${pad((total % 12) + 1)}`;
}

/** 这个月的最后一天 */
export const endOfMonth = (month: string) => addDays(`${addMonths(month, 1)}-01`, -1);

/** 例如“2026 年 12 月” */
export function monthTitle(month: string): string {
  const [year, own] = split(month);
  return `${year} 年 ${own} 月`;
}

export type RangePreset = { label: string; range: DateRange };

/** 范围面板左侧的快捷项。本月、本季度算到今天为止 */
export function rangePresets(now = today()): RangePreset[] {
  const month = monthOf(now);
  const last = addMonths(month, -1);
  const [, own] = split(month);
  return [
    { label: "今天", range: { from: now, to: now } },
    { label: "近 7 天", range: { from: addDays(now, -6), to: now } },
    { label: "近 30 天", range: { from: addDays(now, -29), to: now } },
    { label: "本月", range: { from: `${month}-01`, to: now } },
    { label: "上月", range: { from: `${last}-01`, to: endOfMonth(last) } },
    { label: "本季度", range: { from: `${addMonths(month, -((own - 1) % 3))}-01`, to: now } },
  ];
}

const DATE = /^(\d{4})(?:(\d{2})(\d{2})|\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})\s*日?)$/;
const MONTH = /^(\d{4})(?:(\d{2})|\s*[-/.年]\s*(\d{1,2})\s*月?)$/;
const TIME = /^(\d{1,2}):(\d{2})$|^(\d{2})(\d{2})$/;

/** 全角的数字、冒号换成半角，两头的空格去掉 */
const clean = (text: string) => text.normalize("NFKC").trim();

function parseDate(text: string): string | null {
  const [, year, month, day, looseMonth, looseDay] = DATE.exec(text) ?? [];
  if (!year) return null;
  const value = join(Number(year), Number(month ?? looseMonth), Number(day ?? looseDay));
  // 2 月 30 日这样不存在的，换算以后会变成别的日子
  return Number(year) >= 1000 && fromUtc(utc(value)) === value ? value : null;
}

function parseMonth(text: string): string | null {
  const [, year, month, loose] = MONTH.exec(text) ?? [];
  const own = Number(month ?? loose);
  return year && Number(year) >= 1000 && own >= 1 && own <= 12 ? `${year}-${pad(own)}` : null;
}

function parseTime(text: string): string | null {
  const [, looseHour, looseMinute, hour, minute] = TIME.exec(text) ?? [];
  const hours = Number(hour ?? looseHour);
  const minutes = Number(minute ?? looseMinute);
  return hours <= 23 && minutes <= 59 ? `${pad(hours)}:${pad(minutes)}` : null;
}

/**
 * 把手写的换成统一的写法，认不出、或者没有这一天时是 null，不猜成别的日子。
 * 2026-12-26、2026/12/26、2026.12.26、2026年12月26日、20261226 都认，月和日可以只写一位；
 * 时间认 14:30、9:05、1430
 */
export function parseDateText(type: DateType, input: string): string | null {
  const text = clean(input);
  if (type === "date") return parseDate(text);
  if (type === "month") return parseMonth(text);
  if (type === "time") return parseTime(text);
  // 中间隔一个空格，或者连着写 202612261430
  const [, day = "", time = ""] =
    /^(.+?)(?:\s+|T)(\d{1,2}:?\d{2})$/.exec(text) ?? /^(\d{8})(\d{4})$/.exec(text) ?? [];
  const date = parseDate(day.trim());
  const clock = parseTime(time);
  return date && clock ? `${date} ${clock}` : null;
}

export type DateLimits = {
  /** 最早能选到，写法和值一样，自己也能选 */
  min?: string;
  /** 最晚能选到，写法和值一样，自己也能选 */
  max?: string;
};

/** 在不在能选的范围里 */
export const within = (value: string, { min, max }: DateLimits) =>
  (min === undefined || value >= min) && (max === undefined || value <= max);

/** 一整段里有没有能选的，例如某一天的 00:00 到 23:59 */
export const overlaps = (from: string, to: string, { min, max }: DateLimits) =>
  (min === undefined || to >= min) && (max === undefined || from <= max);
