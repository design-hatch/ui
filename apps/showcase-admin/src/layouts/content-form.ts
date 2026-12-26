import { atMost, need, type Rules } from "./form-check.ts";

// 内容的字段、选项和检查规则。新建、编辑、抽屉用的是同一份，不依赖界面，测试直接加载

/** 新建和编辑都有的几项 */
export type ContentForm = {
  name: string;
  category: string | null;
  owner: string | null;
  note: string;
  start: string | null;
  end: string | null;
  scope: Scope | null;
  /** 可见范围选“指定成员”时才要 */
  members: readonly string[];
  comments: boolean;
};

/** 可见范围 */
export type Scope = "all" | "department" | "members";

/** 抽屉里只改列表上常改的几项 */
export type ContentBrief = Omit<ContentForm, "scope" | "members"> & { amount: number | null };

/** 分组的编辑页，字段最全 */
export type ContentDetail = ContentForm & {
  price: number | null;
  cost: number | null;
  minOrder: number | null;
  currency: string | null;
  /** 低于下限时提醒 */
  alert: boolean;
  minStock: number | null;
  warehouse: string | null;
  tags: readonly string[];
  /** 同一个分类里的先后，小的在前 */
  order: number | null;
  exportable: boolean;
};

/** 标签和上方“还有几处需要修改”里用的是同一个名称 */
export const CONTENT_LABELS: Readonly<Record<keyof (ContentDetail & ContentBrief), string>> = {
  name: "名称",
  category: "分类",
  owner: "负责人",
  note: "说明",
  start: "开始日期",
  end: "截止日期",
  scope: "可见范围",
  members: "可见成员",
  comments: "允许评论",
  amount: "金额",
  price: "单价",
  cost: "成本",
  minOrder: "起订数量",
  currency: "结算币种",
  alert: "低于下限时提醒",
  minStock: "库存下限",
  warehouse: "仓库",
  tags: "标签",
  order: "排序",
  exportable: "允许导出",
};

export const NAME_MAX = 40;
export const NOTE_MAX = 200;
export const TAGS_MAX = 5;

const options = (...labels: string[]) => labels.map((label) => ({ value: label, label }));

export const CATEGORIES = options(
  "经营分析",
  "制度流程",
  "活动方案",
  "采购供应",
  "财务预算",
  "培训资料",
);
export const OWNERS = options("张三", "李四", "王五", "赵六", "孙七", "周八", "吴九", "郑十");
export const CURRENCIES = options("人民币", "美元", "欧元", "港币");
export const WAREHOUSES = options("一号仓库", "二号仓库", "华东仓库");
export const SCOPES: readonly { value: Scope; label: string }[] = [
  { value: "all", label: "全公司" },
  { value: "department", label: "本部门" },
  { value: "members", label: "指定成员" },
];

const name = (value: string) => need("请填写名称")(value) ?? atMost(value, NAME_MAX, "名称");
const note = (value: string) => atMost(value, NOTE_MAX, "说明");
const end = (value: string | null, { start }: { start: string | null }) =>
  need("请选择截止日期")(value) ??
  // 日期写成 2026-12-24，直接比先后。同一天也不行
  (value && start && value <= start ? "截止日期要晚于开始日期" : undefined);

export const CONTENT_RULES: Rules<ContentForm> = {
  name,
  category: need("请选择分类"),
  owner: need("请选择负责人"),
  note,
  start: need("请选择开始日期"),
  end,
  scope: need("请选择可见范围"),
  members: (value, { scope }) => (scope === "members" ? need("请选择可见成员")(value) : undefined),
};

export const BRIEF_RULES: Rules<ContentBrief> = {
  name,
  category: need("请选择分类"),
  owner: need("请选择负责人"),
  start: need("请选择开始日期"),
  end,
  amount: need("请填写金额"),
  note,
};

export const DETAIL_RULES: Rules<ContentDetail> = {
  name,
  category: need("请选择分类"),
  owner: need("请选择负责人"),
  note,
  price: (value) => need("请填写单价")(value) ?? (value === 0 ? "单价要大于 0" : undefined),
  minOrder: need("请填写起订数量"),
  currency: need("请选择结算币种"),
  // 不提醒时用不到下限
  minStock: (value, { alert }) => (alert ? need("请填写库存下限")(value) : undefined),
  warehouse: need("请选择仓库"),
  start: need("请选择开始日期"),
  end,
  scope: need("请选择可见范围"),
  members: (value, { scope }) => (scope === "members" ? need("请选择可见成员")(value) : undefined),
  tags: (value) => (value.length > TAGS_MAX ? `标签最多 ${TAGS_MAX} 个，去掉几个` : undefined),
};
