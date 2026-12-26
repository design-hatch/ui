import type { Todo } from "../layouts/handle-todo-dialog";
import type { Meeting } from "../layouts/workspace";

export const NOW = "2026-12-23 14:30";

export const TODOS: readonly Todo[] = [
  {
    id: "todo-1",
    title: "差旅报销申请",
    kind: "审批",
    from: "李四",
    due: "2026-12-23 18:00",
    details: [
      { label: "事由", value: "去华东分公司做季度复盘" },
      { label: "日期", value: "2026-12-16 至 2026-12-18" },
      { label: "金额", value: "2,460.00 元" },
    ],
  },
  {
    id: "todo-2",
    title: "秋季活动方案",
    kind: "审批",
    from: "王五",
    due: "2026-12-24 12:00",
    details: [
      { label: "部门", value: "市场部" },
      { label: "预算", value: "48,000.00 元" },
      { label: "说明", value: "把场地从室外换到室内，预算不变" },
    ],
  },
  {
    id: "todo-3",
    title: "供应商名单更新",
    kind: "核对",
    from: "赵六",
    due: "2026-12-26 18:00",
    details: [
      { label: "部门", value: "采购部" },
      { label: "改动", value: "新增 2 家，停用 1 家" },
    ],
  },
  {
    id: "todo-4",
    title: "年度预算表",
    kind: "填写",
    from: "郑十",
    due: "2026-12-25 18:00",
    details: [{ label: "要填什么", value: "产品部明年的人员和采购预算" }],
  },
  {
    id: "todo-5",
    title: "办公用品申领",
    kind: "审批",
    from: "周八",
    due: "2026-12-23 12:00",
    details: [{ label: "金额", value: "640.00 元" }],
    done: { passed: true, note: "", at: "2026-12-23 10:12" },
  },
];

export const MEETINGS: readonly Meeting[] = [
  { title: "产品周会", time: "10:00–11:30", location: "三楼会议室", tone: 1 },
  { title: "方案评审", time: "14:00–15:00", location: "二楼会议室", tone: 3 },
  { title: "供应商沟通", time: "16:00–17:30", location: "线上会议", tone: 2 },
];
