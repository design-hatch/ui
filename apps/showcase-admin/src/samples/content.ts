import type { StatusDotTone } from "@/components/ui/status-dot";

export type ContentStatus = "启用" | "进行中" | "待处理" | "停用";
export const STATUS_TONES: Record<ContentStatus, StatusDotTone> = {
  启用: "success",
  进行中: "info",
  待处理: "warning",
  停用: "neutral",
};

export type Content = {
  id: string;
  name: string;
  status: ContentStatus;
  owner: string;
  department: string;
  amount: number;
  /** 2026-12-23 14:30 这样的写法，能直接比大小 */
  updated: string;
};

type Seed = [string, ContentStatus, string, string, number, string];

/** 设计稿里的 6 条，后面的照着编 */
const SEEDS: readonly Seed[] = [
  ["季度经营报表", "启用", "张三", "产品部", 12800, "2026-12-23 14:30"],
  ["新人入职手册", "启用", "李四", "运营部", 3260, "2026-12-23 11:08"],
  ["秋季活动方案", "进行中", "王五", "市场部", 48000, "2026-12-22 18:42"],
  ["供应商名单", "待处理", "赵六", "采购部", 860, "2026-12-22 09:15"],
  ["旧版价格表", "停用", "孙七", "财务部", 0, "2026-12-20 16:20"],
  ["年会物料清单", "启用", "周八", "行政部", 9450, "2026-12-19 10:02"],
  ["客户回访记录", "进行中", "吴九", "客服部", 1520, "2026-12-18 17:26"],
  ["仓库盘点表", "启用", "郑十", "仓储部", 27300, "2026-12-18 09:40"],
  ["差旅报销规则", "启用", "孙七", "财务部", 0, "2026-12-17 15:11"],
  ["门店巡检清单", "待处理", "李四", "运营部", 640, "2026-12-17 08:55"],
  ["春季选品计划", "进行中", "王五", "市场部", 35600, "2026-12-16 19:03"],
  ["设备维修台账", "停用", "周八", "行政部", 4180, "2026-12-15 13:47"],
];

const pad = (value: number) => String(value).padStart(2, "0");

/** 1,284 条，够翻 65 页 */
export const CONTENTS: readonly Content[] = Array.from({ length: 1284 }, (_, index) => {
  const [name, status, owner, department, amount, updated] = SEEDS[index % SEEDS.length] as Seed;
  const round = Math.floor(index / SEEDS.length);
  const day = new Date(Date.UTC(2026, 11, 14) - index * 21_600_000);
  return {
    id: `A-${1024 + index}`,
    name: round === 0 ? name : `${name} ${round + 1}`,
    status,
    owner,
    department,
    amount: round === 0 ? amount : (amount * (round + 3)) / 2,
    updated:
      round === 0
        ? updated
        : `${day.getUTCFullYear()}-${pad(day.getUTCMonth() + 1)}-${pad(day.getUTCDate())} ${pad(day.getUTCHours())}:${pad((index * 7) % 60)}`,
  };
});

export const DEPARTMENTS = [...new Set(SEEDS.map(([, , , department]) => department))];

/** 金额写成 12,800.00 */
export const formatAmount = (amount: number) =>
  amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
