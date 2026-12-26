// 一条内容长什么样，列表、卡片、抽屉、详情都用它

export type ContentStatus = "启用" | "进行中" | "待处理" | "停用";
/** 状态点和标签用同一种颜色 */
export const STATUS_TONES = {
  启用: "success",
  进行中: "info",
  待处理: "warning",
  停用: "neutral",
} as const satisfies Record<ContentStatus, string>;

export type Content = {
  /** 编号 */
  id: string;
  name: string;
  status: ContentStatus;
  /** 报表、文档、名单这些 */
  kind: string;
  owner: string;
  department: string;
  quantity: number;
  amount: number;
  /** 完成度，0 到 100 */
  progress: number;
  /** 2026-12-23 14:30 这样的写法，能直接比大小 */
  created: string;
  updated: string;
  category?: string;
  /** 开始和截止那一天，2026-10-01 这样的写法 */
  start?: string;
  end?: string;
  /** 说明，写清它是什么 */
  note?: string;
  /** 允许评论，不写是允许 */
  comments?: boolean;
  /** 备注，记一句现在的情况，例如“还差 3 家门店” */
  remark?: string;
  /** 卡片上的图片，没有图时是 null */
  cover?: string | null;
};

/** 金额写成 12,800.00 */
export const formatAmount = (amount: number) =>
  amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const FIELDS: readonly [field: string, read: (content: Content) => string | undefined][] = [
  ["名称", ({ name }) => name],
  ["状态", ({ status }) => status],
  ["分类", ({ category }) => category],
  ["负责人", ({ owner }) => owner],
  ["部门", ({ department }) => department],
  ["金额", ({ amount }) => formatAmount(amount)],
  ["开始日期", ({ start }) => start],
  ["截止日期", ({ end }) => end],
  ["说明", ({ note }) => note],
  ["备注", ({ remark }) => remark],
];

/** 改了哪几个字段，改前和改后是什么。没填过和清空了算一样 */
export const changesOf = (before: Content, after: Content) =>
  FIELDS.flatMap(([field, read]) => {
    const from = read(before) || undefined;
    const to = read(after) || undefined;
    return from === to ? [] : [{ field, from, to }];
  });
