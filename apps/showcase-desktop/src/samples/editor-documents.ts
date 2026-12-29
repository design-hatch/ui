import type { StoredDocument } from "../layouts/document-store";
import type { DocumentContent } from "../layouts/document-text";
import { PHOTOS } from "./photos";

const text = (words: string): DocumentContent => ({ type: "text", text: words });
const h = (level: number, words: string): DocumentContent => ({
  type: "heading",
  attrs: { level },
  content: [text(words)],
});
const p = (words: string): DocumentContent => ({ type: "paragraph", content: [text(words)] });
const list = (...items: string[]): DocumentContent => ({
  type: "bulletList",
  content: items.map((item) => ({ type: "listItem", content: [p(item)] })),
});

const PLAN: DocumentContent = {
  type: "doc",
  content: [
    h(1, "项目计划"),
    p("在街角的小广场办一场半天的市集，二十个摊位，主要是手工和旧物。"),
    h(2, "时间安排"),
    p("提前两周开放报名，当天上午布置，下午两点开始，傍晚六点收摊。"),
    p("想摆摊的朋友在报名表里填写名称和需要的桌子数量。"),
    list(
      "12月12日 开放报名，超过 100 人就分两场",
      "12月24日 确认摊位和电源",
      "12月26日 上午布置，下午两点开始",
    ),
    h(2, "场地"),
    p("入口放在街角，中间留出三米宽的通道，雨天改到旁边的室内。"),
    {
      type: "image",
      attrs: { src: PHOTOS[0]?.src, alt: "周末的街角市集，小广场上摆满了摊位" },
    },
    h(2, "分工"),
    p("四个人各管一块，每天下班前在群里说一声做到哪里了，忙不过来就早点讲，大家一起想办法。"),
    list(
      "张三联系场地和电源，当天在入口接待",
      "李四整理摊主名单，提前一天发出提醒",
      "王五准备桌椅、指示牌和雨棚",
      "赵六拍照，结束以后写一篇总结",
    ),
    h(2, "预算"),
    p("总共三千元，场地免费，钱主要花在桌椅和印刷上。超过五百元的，先问过张三再付，票据都要留好。"),
    list("租桌椅 1,600 元", "海报和指示牌 800 元", "饮用水和备用金 600 元"),
  ],
};

const MEETING: DocumentContent = {
  type: "doc",
  content: [
    h(1, "会议记录"),
    { ...p("12月23日 上午，张三、李四、王五"), attrs: { note: true } },
    h(2, "结论"),
    list(
      "发布清单本周五前定稿，由王五核对",
      "场地定在街角小广场，周六上午进场",
      "报名截止到周四中午",
    ),
    h(2, "还没定的"),
    list("雨天的备用场地", "要不要请一支小乐队"),
  ],
};

/** 设计稿里开着的四份 */
export const EDITOR_DOCUMENTS: readonly StoredDocument[] = [
  { id: "plan", name: "项目计划", kind: "text", content: PLAN, state: "saved", savedAt: "14:30" },
  {
    id: "meeting",
    name: "会议记录",
    kind: "text",
    content: MEETING,
    state: "saved",
    savedAt: "09:12",
  },
  { id: "budget", name: "预算表", kind: "sheet", state: "saved", savedAt: "18:05" },
  { id: "cover", name: "封面图", kind: "image", state: "saved", savedAt: "11:40" },
];

/** 保存失败的那一份：磁盘满了 */
export const EDITOR_UNSAVED: readonly StoredDocument[] = EDITOR_DOCUMENTS.map((one) =>
  one.id === "plan"
    ? {
        ...one,
        state: "failed",
        reason: "磁盘空间不够，先清理一些空间再重试",
        savedAt: "14:26",
      }
    : one,
);

export type BudgetRow = { id: string; item: string; count: string; money: number };
export const EDITOR_BUDGET: readonly BudgetRow[] = [
  { id: "tables", item: "租桌椅", count: "20 套", money: 1600 },
  { id: "poster", item: "海报", count: "30 张", money: 450 },
  { id: "signs", item: "指示牌", count: "7 块", money: 350 },
  { id: "water", item: "饮用水", count: "6 箱", money: 180 },
  { id: "spare", item: "备用金", count: "", money: 420 },
];
