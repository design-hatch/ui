import { addDays, addMonths, type DateRange, daysIn, monthOf } from "@/components/ui/date";
import type { DonutItem } from "@/components/ui/donut-chart";
import type { FunnelStep } from "@/components/ui/funnel-chart";
import type { Ranked, Summary, Trend } from "../layouts/dashboard";

// 看板的示例数据。近一年的照抄设计稿，别的范围由每天的访问量算出来，不用随机数，每次都一样

export const TODAY = "2026-12-23";
export const YEAR: DateRange = { from: "2026-01-01", to: TODAY };

const MONTHS: Readonly<Record<string, readonly number[]>> = {
  "2026": [4200, 4860, 5120, 5680, 6050, 5920, 6900, 7450, 7200, 8280, 9000, 9860],
  "2025": [3640, 3900, 4340, 4120, 4720, 5220, 5040, 5920, 6140, 6430, 6910, 7240],
};
/** 从周日到周六，工作日多、周末少 */
const WEEKDAYS = [0.62, 1.12, 1.2, 1.16, 1.14, 1.08, 0.68];

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);

function visitsIn(month: string): number {
  const [year = "", index] = month.split("-");
  const known = MONTHS[year]?.[Number(index) - 1];
  // 更早的，每往前一年少一成多
  const oldest = MONTHS["2025"]?.[Number(index) - 1] ?? 0;
  return known ?? Math.round(oldest * 0.86 ** Math.max(1, 2025 - Number(year)));
}
const visitsOn = (day: string) => {
  const weight = WEEKDAYS[new Date(`${day}T00:00:00Z`).getUTCDay()] ?? 1;
  return Math.round((visitsIn(monthOf(day)) / 30.4) * weight);
};
const visitsOf = ({ from, to }: DateRange) =>
  sum(Array.from({ length: daysIn({ from, to }) }, (_, index) => visitsOn(addDays(from, index))));

/** 去年的同一天。2 月 29 日没有对应的，算 28 日 */
const lastYear = (day: string) =>
  `${Number(day.slice(0, 4)) - 1}${day.slice(4)}`.replace("-02-29", "-02-28");
const before = ({ from, to }: DateRange): DateRange => ({ from: lastYear(from), to: lastYear(to) });

const isYear = ({ from, to }: DateRange) => from === YEAR.from && to === YEAR.to;
/** 这个范围的访问量是近一年的几分之几 */
const ratioOf = (range: DateRange) => visitsOf(range) / visitsOf(YEAR);
/** 同一个范围每次一样的小波动，-1 到 1 */
const wave = ({ from, to }: DateRange, index: number) =>
  Math.sin(
    Array.from(from + to, (char) => char.charCodeAt(0)).reduce((a, b) => a * 3 + b) + index * 2.4,
  );

/** 31 天以内一天一个点，4 个月以内一周一个，再长就按月 */
function splitOf({ from, to }: DateRange): readonly { x: string; range: DateRange }[] {
  const days = daysIn({ from, to });
  if (days <= 122) {
    const step = days <= 31 ? 1 : 7;
    return Array.from({ length: Math.ceil(days / step) }, (_, index) => {
      const start = addDays(from, index * step);
      const end = addDays(start, step - 1);
      return { x: start.slice(5), range: { from: start, to: end > to ? to : end } };
    });
  }
  const months: string[] = [];
  for (let month = monthOf(from); month <= monthOf(to); month = addMonths(month, 1))
    months.push(month);
  const sameYear = from.slice(0, 4) === to.slice(0, 4);
  return months.map((month) => {
    const start = `${month}-01`;
    const end = addDays(`${addMonths(month, 1)}-01`, -1);
    return {
      x: sameYear ? `${Number(month.slice(5))} 月` : month,
      range: { from: start < from ? from : start, to: end > to ? to : end },
    };
  });
}

export function trendOf(range: DateRange): Trend {
  const names = isYear(range) ? (["今年", "去年"] as const) : (["这段时间", "去年同期"] as const);
  return {
    names,
    rows: splitOf(range).map(({ x, range: part }, index) =>
      isYear(range)
        ? { x, now: MONTHS["2026"]?.[index] ?? 0, before: MONTHS["2025"]?.[index] ?? 0 }
        : { x, now: visitsOf(part), before: visitsOf(before(part)) },
    ),
  };
}

const UP = [40, 48, 45, 53, 49, 58, 54, 63, 59, 68, 64, 80];
const DOWN = [80, 72, 75, 66, 70, 60, 64, 54, 48, 51, 42, 38];
/** 迷你图会把起伏撑满，持平的就画成一条直线 */
const FLAT = UP.map(() => 128);

export function summaryOf(range: DateRange, updated: string): Summary {
  if (isYear(range))
    return {
      updated,
      compare: "比去年",
      stats: {
        visits: { value: 98600, change: 12.4, points: UP },
        users: { value: 1284, change: 8.1, points: UP },
        amount: { value: 486200, change: -3.6, points: DOWN },
        response: { value: 128, change: 0, points: FLAT },
      },
    };
  const visits = visitsOf(range);
  const change = (visits / visitsOf(before(range)) - 1) * 100;
  const points = splitOf(range).map(({ range: part }) => visitsOf(part));
  const near = (index: number) => 1 + wave(range, index) / 12;
  return {
    updated,
    compare: "比去年同期",
    stats: {
      visits: { value: visits, change, points },
      users: {
        value: usersOf(range),
        change: change * 0.6 * near(1),
        points: points.map((value, index) => value * near(index)),
      },
      amount: {
        value: Math.round(486200 * ratioOf(range) * near(2)),
        change: 6 * wave(range, 3),
        points: points.map((value, index) => value * near(index + 5)),
      },
      response: {
        value: Math.round(128 * near(4)),
        change: 4 * wave(range, 4),
        points: points.map((_, index) => near(4 + index / 6)),
      },
    },
  };
}

const usersOf = (range: DateRange) =>
  isYear(range) ? 1284 : Math.max(5, Math.round(1284 * ratioOf(range)));

const SOURCES = [
  { key: "product", name: "产品部", share: 36 },
  { key: "operation", name: "运营部", share: 25 },
  { key: "market", name: "市场部", share: 20 },
  { key: "finance", name: "财务部", share: 12 },
  { key: "other", name: "其他", share: 7, other: true },
];

export function sourcesOf(range: DateRange): readonly DonutItem[] {
  const shares = SOURCES.map(({ share }, index) =>
    isYear(range) ? share : share * (1 + wave(range, index) / 5),
  );
  const users = usersOf(range);
  const values = shares.map((share) => Math.round((users * share) / sum(shares)));
  // 四舍五入差的那几个算在第一项里，合计才和“新增用户”一样
  return SOURCES.map(({ share: _, ...item }, index) => ({
    ...item,
    value: (values[index] ?? 0) + (index === 0 ? users - sum(values) : 0),
  }));
}

const RANKING: readonly Ranked[] = [
  { id: "A-1024", name: "季度经营报表", visits: 12800, percent: 62, updated: "2026-12-23 14:30" },
  { id: "A-1023", name: "新人入职手册", visits: 8460, percent: 41, updated: "2026-12-23 11:08" },
  { id: "A-1022", name: "秋季活动方案", visits: 6120, percent: 30, updated: "2026-12-22 18:42" },
  { id: "A-1017", name: "培训课程表", visits: 3980, percent: 19, updated: "2026-12-18 09:40" },
];

export function rankingOf(range: DateRange): readonly Ranked[] {
  if (isYear(range)) return RANKING;
  const ratio = ratioOf(range);
  return RANKING.map((row, index) => {
    const near = 1 + wave(range, index) / 3;
    return {
      ...row,
      visits: Math.round(row.visits * ratio * near),
      percent: Math.round(row.percent * near),
    };
  }).toSorted((a, b) => b.visits - a.visits);
}

export function funnelOf(range: DateRange): readonly FunnelStep[] {
  const [visit = 0, ...rates] = isYear(range)
    ? [12800, 0.38, 0.4, 0.3]
    : [
        Math.round(12800 * ratioOf(range)),
        ...[0.38, 0.4, 0.3].map((rate, index) => rate * (1 + wave(range, index) / 6)),
      ];
  const values = [visit];
  for (const rate of rates) values.push(Math.round((values.at(-1) ?? 0) * rate));
  return ["访问", "注册", "试用", "付费"].map((name, index) => ({
    key: name,
    name,
    value: values[index] ?? 0,
  }));
}
