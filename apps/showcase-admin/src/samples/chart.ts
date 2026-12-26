import type { ChartSeries } from "@/components/ui/chart-parts";

/** 三个渠道近 12 个月的数，图表示例共用 */
export const CHANNELS: readonly ChartSeries[] = [
  { key: "web", name: "网页" },
  { key: "app", name: "应用" },
  { key: "partner", name: "合作方" },
];

const row = (month: string, web: number, app: number, partner: number) => ({
  month,
  web,
  app,
  partner,
});
export const MONTHS = [
  row("2026-01", 4200, 2100, 900),
  row("2026-02", 3800, 2300, 1100),
  row("2026-03", 5100, 2800, 1000),
  row("2026-04", 5600, 3100, 1400),
  row("2026-05", 5200, 3600, 1700),
  row("2026-06", 6400, 3900, 1600),
  row("2026-07", 7100, 4300, 2100),
  row("2026-08", 6800, 4900, 2400),
  row("2026-09", 7900, 5200, 2300),
  row("2026-10", 8300, 5000, 2800),
  row("2026-11", 9100, 5700, 3100),
  row("2026-12", 9860, 6200, 2900),
];

/** 2026-12 → 12 月 */
export const monthOf = (month: string | number) => `${Number(String(month).slice(5))} 月`;

export const EDGES = {
  gaps: [
    { month: "2026-01", web: 4200 },
    { month: "2026-02", web: null },
    { month: "2026-03", web: 5100 },
    { month: "2026-04", web: null },
    { month: "2026-05", web: 5200 },
    { month: "2026-06", web: 6400 },
    { month: "2026-07", web: 7100 },
    { month: "2026-08", web: null },
  ],
  one: [{ month: "2026-12", web: 9860 }],
  zeros: ["2026-10", "2026-11", "2026-12"].map((month) => ({ month, web: 0 })),
  huge: [
    { month: "2026-10", web: 812_000_000_000 },
    { month: "2026-11", web: 1_260_000_000_000 },
    { month: "2026-12", web: 987_654_321_000 },
  ],
  negative: [
    { month: "2026-07", web: 1200, app: 600 },
    { month: "2026-08", web: -800, app: 900 },
    { month: "2026-09", web: -1500, app: -400 },
    { month: "2026-10", web: 300, app: -700 },
    { month: "2026-11", web: 1900, app: 500 },
    { month: "2026-12", web: 1400, app: 800 },
  ],
};
