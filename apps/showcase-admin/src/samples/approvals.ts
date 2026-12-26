import type { Approval } from "../layouts/approval";

const submitted = (name: string, time: string) => ({
  id: "submitted",
  name,
  action: "提交了申请",
  time,
});
const said = (name: string, time: string, comment: string) => ({
  id: "comment",
  name,
  action: "发表了评论",
  time,
  comment,
});

/**
 * 差旅报销申请。“列表_主从分栏”和“流程_审批”说的是同一条，内容只有一份；
 * 提交和评论的时间两张设计稿写得不一样，各照各的
 */
const travel = (sent: string, commented: string): Approval => ({
  id: "travel",
  code: "A-1024",
  title: "差旅报销申请",
  by: "李四",
  department: "运营部",
  submitted: sent,
  due: "2026-12-23 20:30",
  summary: "上海出差 3 天，合计 3,260 元。",
  fields: [
    { label: "出差日期", value: "2026-12-15 至 2026-12-17" },
    { label: "地点", value: "上海" },
    { label: "合计金额", value: "3,260.00 元" },
    { label: "收款账户", value: "尾号 6411" },
  ],
  expenses: [
    { id: "1", name: "往返车票", date: "2026-12-15", receipts: 2, amount: 1106 },
    { id: "2", name: "住宿 2 晚", date: "2026-12-15", receipts: 1, amount: 1520 },
    { id: "3", name: "市内交通和餐饮", date: "2026-12-17", receipts: 5, amount: 634 },
  ],
  attachments: [
    { key: "hotel", name: "住宿发票.pdf", size: 320 * 1024, state: "done" },
    { key: "tickets", name: "车票.pdf", size: 180 * 1024, state: "done" },
  ],
  records: [submitted("李四", sent), said("李四", commented, "车票和住宿发票已经上传。")],
});

/** 设计稿“列表_主从分栏”左边的 7 条。右边只画了第一条，其余的详情照同样的写法补上 */
export const APPROVALS: readonly Approval[] = [
  travel("2026-12-23 14:30", "2026-12-23 14:32"),
  {
    id: "campaign",
    code: "A-1022",
    title: "秋季活动方案",
    by: "王五",
    department: "市场部",
    submitted: "2026-12-23 11:08",
    summary: "预算调整到 48,000 元，请确认。",
    unread: true,
    fields: [
      { label: "调整前", value: "42,000.00 元" },
      { label: "调整后", value: "48,000.00 元" },
      { label: "活动日期", value: "2026-12-28 至 2026-12-30" },
      { label: "备注" },
    ],
    expenses: [
      { id: "1", name: "场地和搭建", date: "2026-12-28", amount: 26000 },
      { id: "2", name: "物料制作", date: "2026-12-26", amount: 14000 },
      { id: "3", name: "现场人员", date: "2026-12-28", amount: 8000 },
    ],
    records: [submitted("王五", "2026-12-23 11:08")],
  },
  {
    id: "suppliers",
    code: "A-1021",
    title: "供应商名单更新",
    by: "赵六",
    department: "采购部",
    submitted: "2026-12-22 18:42",
    summary: "新增 2 家，停用 1 家。",
    fields: [
      { label: "生效日期", value: "2027-01-01" },
      { label: "新增", value: "2 家" },
      { label: "停用", value: "1 家" },
      { label: "备注", value: "停用的一家合同已到期" },
    ],
    records: [submitted("赵六", "2026-12-22 18:42")],
  },
  {
    id: "prices",
    code: "A-1020",
    title: "价格表停用",
    by: "孙七",
    department: "财务部",
    submitted: "2026-12-22 09:15",
    summary: "旧版价格表已由新表代替。",
    fields: [
      { label: "停用日期", value: "2026-12-31" },
      { label: "代替它的", value: "新版价格表" },
      { label: "影响范围", value: "全公司" },
      { label: "备注" },
    ],
    records: [submitted("孙七", "2026-12-22 09:15")],
  },
  {
    id: "materials",
    code: "A-1019",
    title: "物料采购申请",
    by: "周八",
    department: "行政部",
    submitted: "2026-12-21 16:20",
    summary: "年会物料，合计 9,450 元。",
    fields: [
      { label: "到货日期", value: "2026-12-29" },
      { label: "用途", value: "年会" },
      { label: "合计金额", value: "9,450.00 元" },
      { label: "备注" },
    ],
    expenses: [
      { id: "1", name: "礼品盒", date: "2026-12-29", amount: 5400 },
      { id: "2", name: "桌卡和胸牌", date: "2026-12-27", amount: 1650 },
      { id: "3", name: "布置用品", date: "2026-12-29", amount: 2400 },
    ],
    records: [submitted("周八", "2026-12-21 16:20")],
  },
  {
    id: "inspection",
    code: "A-1018",
    title: "巡检记录补充",
    by: "吴九",
    department: "运营部",
    submitted: "2026-12-20 17:36",
    summary: "补充了三家门店的照片。",
    fields: [
      { label: "巡检日期", value: "2026-12-18" },
      { label: "门店", value: "3 家" },
      { label: "照片", value: "12 张" },
      { label: "备注" },
    ],
    records: [submitted("吴九", "2026-12-20 17:36")],
  },
  {
    id: "courses",
    code: "A-1017",
    title: "课程表调整",
    by: "郑十",
    department: "人事部",
    submitted: "2026-12-18 09:40",
    summary: "一月课程改到周三下午。",
    fields: [
      { label: "生效日期", value: "2027-01-01" },
      { label: "调整前", value: "周一上午" },
      { label: "调整后", value: "周三下午" },
      { label: "备注" },
    ],
    records: [submitted("郑十", "2026-12-18 09:40")],
  },
];

/** 设计稿“流程_审批”打开的是第一条，处理完接着往下 */
export const APPROVAL_QUEUE: readonly Approval[] = [
  travel("2026-12-23 09:30", "2026-12-23 09:32"),
  ...APPROVALS.slice(1),
];
