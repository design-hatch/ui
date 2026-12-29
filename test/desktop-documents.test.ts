import assert from "node:assert/strict";
import { test } from "node:test";
import {
  copyName,
  dayText,
  describeFile,
  type DocumentItem,
  filterDocuments,
  modifiedText,
  nameProblem,
  NO_FILTER,
  sortDocuments,
  toggled,
} from "../apps/showcase-desktop/src/layouts/documents.ts";

const item = (name: string, change: Partial<DocumentItem> = {}): DocumentItem => ({
  id: name,
  name,
  kind: "text",
  status: "已完成",
  owner: "张三",
  modified: "2026-12-23 14:30",
  size: 1024,
  ...change,
});
const ids = (list: readonly DocumentItem[]) => list.map(({ id }) => id);

test("按拼音排名称，数字按大小排", () => {
  const list = [item("会议记录 10"), item("预算表"), item("会议记录 9"), item("封面图")];
  assert.deepEqual(ids(sortDocuments(list, { key: "name", direction: "asc" })), [
    "封面图",
    "会议记录 9",
    "会议记录 10",
    "预算表",
  ]);
});

test("时间、大小一样的按名称排，倒过来排时名称的先后不倒", () => {
  const list = [
    item("预算表", { modified: "2026-12-22 18:05" }),
    item("旧版说明"),
    item("项目计划"),
    item("采访提纲"),
  ];
  assert.deepEqual(ids(sortDocuments(list, { key: "modified", direction: "desc" })), [
    "采访提纲",
    "旧版说明",
    "项目计划",
    "预算表",
  ]);
  assert.deepEqual(list[0]?.id, "预算表", "不改原来的数组");
});

test("状态按要不要处理排，不按拼音", () => {
  const list = [
    item("a", { status: "已过期" }),
    item("b", { status: "待审核" }),
    item("c", { status: "进行中" }),
  ];
  assert.deepEqual(ids(sortDocuments(list, { key: "status", direction: "asc" })), ["b", "c", "a"]);
});

test("几个词都要有，也搜得到负责人；没有条件时原样返回", () => {
  const list = [item("项目计划"), item("项目预算", { owner: "王五" }), item("Plan A")];
  assert.equal(filterDocuments(list, NO_FILTER), list);
  assert.deepEqual(ids(filterDocuments(list, { ...NO_FILTER, query: " 项目  王五 " })), [
    "项目预算",
  ]);
  assert.deepEqual(ids(filterDocuments(list, { ...NO_FILTER, query: "plan" })), ["Plan A"]);
  assert.deepEqual(ids(filterDocuments(list, { ...NO_FILTER, owners: ["张三"] })), [
    "项目计划",
    "Plan A",
  ]);
  assert.deepEqual(filterDocuments(list, { ...NO_FILTER, statuses: ["待审核"] }), []);
});

test("勾上、去掉", () => {
  assert.deepEqual(toggled(["a"], "b"), ["a", "b"]);
  assert.deepEqual(toggled(["a", "b"], "a"), ["b"]);
});

test("今年的不写年份", () => {
  const now = "2026-12-23 14:30";
  assert.equal(modifiedText("2026-12-08 14:18", now), "12-08 14:18");
  assert.equal(modifiedText("2025-12-08 14:18", now), "2025-12-08");
});

test("副本的名称接着往下编，副本的副本不叠字", () => {
  assert.equal(copyName("项目计划", ["项目计划"]), "项目计划 副本");
  assert.equal(copyName("项目计划 副本", ["项目计划", "项目计划 副本"]), "项目计划 副本 2");
  assert.equal(copyName("项目计划", ["项目计划 副本", "项目计划 副本 2"]), "项目计划 副本 3");
});

test("改名：空的、带斜杠的、重名的说得出原因", () => {
  assert.equal(nameProblem("  ", []), "写上名称");
  assert.match(nameProblem("a/b", []) ?? "", /不能有/);
  assert.match(nameProblem("预算表 ", ["预算表"]) ?? "", /已经有/);
  assert.equal(nameProblem("预算表 2", ["预算表"]), undefined);
});

test("今天改的写“今天”，别的写日期", () => {
  const now = "2026-12-23 14:30";
  assert.equal(dayText("2026-12-23 09:12", now), "今天 09:12");
  assert.equal(dayText("2026-12-22 18:05", now), "12-22 18:05");
  assert.equal(dayText("2025-12-23 18:05", now), "2025-12-23");
});

test("拖进来的文件去掉后缀，按后缀和类型算哪一种", () => {
  assert.deepEqual(describeFile("报价.XLSX", ""), { name: "报价", kind: "sheet" });
  assert.deepEqual(describeFile("合影.2.png", "image/png"), { name: "合影.2", kind: "image" });
  assert.deepEqual(describeFile("说明", ""), { name: "说明", kind: "text" });
  assert.deepEqual(describeFile(".env", ""), { name: ".env", kind: "text" });
});
