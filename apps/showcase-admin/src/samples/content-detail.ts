import type { Content } from "../layouts/content";
import type { DetailMember, Permission, Person } from "../layouts/detail-members";
import { findDepartment } from "../layouts/members";
import type { ContentDetail } from "../layouts/use-content-detail";
import { CONTENTS } from "./content";
import { DEPARTMENT_TREE, MEMBERS } from "./members";

const content = CONTENTS.find(({ id }) => id === "A-1024") as Content;

/** 三种详情页画的是同一条内容 */
export const DETAIL: ContentDetail = {
  content,
  source: "手动创建",
  visibility: "全公司",
  expenses: [
    { id: "1", name: "数据整理", owner: "李四", quantity: 4, price: 800 },
    { id: "2", name: "图表制作", owner: "王五", quantity: 6, price: 900 },
    { id: "3", name: "核对和校对", owner: "赵六", quantity: 3, price: 1400 },
  ],
  attachments: [
    { key: "data", name: "四季度数据.xlsx", size: 2.4 * 1024 * 1024, state: "done" },
    { key: "notes", name: "汇报说明.pdf", size: 860 * 1024, state: "done" },
  ],
  records: [
    {
      id: "comment",
      name: "李四",
      action: "发表了评论",
      time: "2026-12-23 14:32",
      comment: "四季度的数据已经核对过，可以发布。",
    },
    {
      id: "changed",
      name: "张三",
      action: "修改了 2 个字段",
      time: "2026-12-23 14:30",
      changes: [
        { field: "状态", from: "停用", to: "启用" },
        { field: "负责人", from: "李四", to: "张三" },
      ],
    },
    { id: "uploaded", name: "王五", action: "上传了 1 个附件", time: "2026-12-23 11:08" },
    { id: "created", name: "张三", action: "创建了这条内容", time: "2026-12-01 09:20" },
  ],
};

/** 前 6 位照设计稿，后 6 位接着往下写 */
const JOINED: readonly [name: string, department: string, permission: Permission][] = [
  ["张三", "产品部", "可管理"],
  ["李四", "运营部", "可编辑"],
  ["王五", "市场部", "可编辑"],
  ["赵六", "采购部", "可查看"],
  ["孙七", "财务部", "可查看"],
  ["周八", "行政部", "可查看"],
  ["吴九", "运营部", "可查看"],
  ["郑十", "人事部", "可编辑"],
  ["陈一", "产品部", "可查看"],
  ["刘二", "市场部", "可查看"],
  ["黄三", "采购部", "可查看"],
  ["林四", "财务部", "可编辑"],
];
export const DETAIL_MEMBERS: readonly DetailMember[] = JOINED.flatMap(
  ([name, department, permission], index) => {
    const member = MEMBERS.find((one) => one.name === name);
    const joined = `2026-12-${String(index + 1).padStart(2, "0")}`;
    return member
      ? [{ id: member.id, name, email: member.email, department, permission, joined }]
      : [];
  },
);

/** 能加进来的人 */
export const PEOPLE: readonly Person[] = MEMBERS.map(({ id, name, email, department }) => ({
  id,
  name,
  email,
  department: findDepartment(DEPARTMENT_TREE, department)?.name ?? "",
}));
