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

/** 设计稿“框架_已滚动”里的 20 条，正好是第 1 页 */
const SEEDS: readonly Seed[] = [
  ["季度经营报表", "启用", "张三", "产品部", 12800, "2026-12-23 14:30"],
  ["新人入职手册", "启用", "李四", "运营部", 3260, "2026-12-23 11:08"],
  ["秋季活动方案", "进行中", "王五", "市场部", 48000, "2026-12-22 18:42"],
  ["供应商名单", "待处理", "赵六", "采购部", 860, "2026-12-22 09:15"],
  ["旧版价格表", "停用", "孙七", "财务部", 0, "2026-12-20 16:20"],
  ["年会物料清单", "启用", "周八", "行政部", 9450, "2026-12-19 10:02"],
  ["门店巡检记录", "进行中", "吴九", "运营部", 1200, "2026-12-18 17:36"],
  ["培训课程表", "启用", "郑十", "人事部", 5600, "2026-12-18 09:40"],
  ["客户回访名单", "待处理", "张三", "市场部", 720, "2026-12-17 15:12"],
  ["仓库盘点表", "启用", "李四", "采购部", 2380, "2026-12-16 11:25"],
  ["网站改版计划", "进行中", "王五", "产品部", 36000, "2026-12-15 14:08"],
  ["合同模板", "启用", "赵六", "法务部", 0, "2026-12-12 10:50"],
  ["审批流程图", "启用", "孙七", "行政部", 0, "2026-12-11 09:30"],
  ["会议纪要", "启用", "周八", "产品部", 0, "2026-12-10 16:05"],
  ["差旅标准", "启用", "吴九", "财务部", 1500, "2026-12-10 09:30"],
  ["年度预算表", "待处理", "郑十", "财务部", 18200, "2026-12-09 15:20"],
  ["值班安排表", "启用", "李四", "行政部", 0, "2026-12-08 17:45"],
  ["办公用品申领", "启用", "周八", "行政部", 640, "2026-12-08 10:12"],
  ["设备台账", "启用", "赵六", "采购部", 27300, "2026-12-05 14:36"],
  ["固定资产清单", "启用", "孙七", "财务部", 64000, "2026-12-04 09:20"],
];

const pad = (value: number) => String(value).padStart(2, "0");

/** 1,284 条，够翻 65 页 */
export const CONTENTS: readonly Content[] = Array.from({ length: 1284 }, (_, index) => {
  const [name, status, owner, department, amount, updated] = SEEDS[index % SEEDS.length] as Seed;
  const round = Math.floor(index / SEEDS.length);
  const day = new Date(Date.UTC(2026, 11, 9) - index * 21_600_000);
  return {
    // 第 1 页照设计稿从 A-1024 往下排，后面的接着往上编，不重复就行
    id: `A-${round === 0 ? 1024 - index : 1024 + index}`,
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
