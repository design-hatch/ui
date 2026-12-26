import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type Decided,
  leftText,
  nextPending,
  progressOf,
} from "../apps/showcase-admin/src/layouts/approval-progress.ts";
import {
  countsOf,
  inTab,
  type MessageKind,
  unreadCount,
} from "../apps/showcase-admin/src/layouts/message-tabs.ts";

const NOW = "2026-12-23 14:30";
const APPLY = { by: "李四", submitted: "2026-12-23 09:30", due: "2026-12-23 20:30" };
const DONE = { by: "张三", at: "2026-12-23 14:31" };

test("还没处理：停在主管这一步，写出还剩多久", () => {
  const { steps, current, error } = progressOf(APPLY, NOW);
  assert.deepEqual([current, error], [1, false]);
  assert.deepEqual(
    steps.map(({ description }) => description),
    ["李四 · 12-23 09:30", "等你处理，还剩 6 小时", "主管通过后开始"],
  );
  assert.equal(progressOf({ ...APPLY, due: undefined }, NOW).steps[1]?.description, "等你处理");
});

test("同意以后轮到财务", () => {
  const { steps, current, error } = progressOf(
    { ...APPLY, decided: { ...DONE, passed: true } },
    NOW,
  );
  assert.deepEqual([current, error], [2, false]);
  assert.equal(steps[1]?.description, "张三同意 · 12-23 14:31");
  assert.equal(steps[2]?.description, "等财务部处理");
});

test("拒绝停在主管这一步，后面怎么走看退回到哪里", () => {
  const rejected = (to: "applicant" | "end"): Decided => ({
    ...DONE,
    passed: false,
    reason: "缺发票",
    to,
  });
  const last = (to: "applicant" | "end") =>
    progressOf({ ...APPLY, decided: rejected(to) }, NOW).steps[2]?.description;
  const { current, error } = progressOf({ ...APPLY, decided: rejected("end") }, NOW);
  assert.deepEqual([current, error], [1, true]);
  assert.equal(last("applicant"), "李四重新提交后开始");
  assert.equal(last("end"), "流程已经结束");
});

test("离截止还有多久", () => {
  const cases: [string, string][] = [
    ["2026-12-23 14:31", "还剩 1 分钟"],
    ["2026-12-23 15:29", "还剩 59 分钟"],
    ["2026-12-23 15:30", "还剩 1 小时"],
    ["2026-12-25 14:29", "还剩 1 天"],
    ["2026-12-23 14:30", "马上到期"],
    ["2026-12-21 14:30", "已超时 2 天"],
  ];
  for (const [due, text] of cases) assert.equal(leftText(due, NOW), text, due);
});

test("处理完接着看下一条，到头了从前面找", () => {
  const items = [{ id: "1" }, { id: "2", decided: DONE }, { id: "3" }];
  assert.equal(nextPending(items, "1")?.id, "3");
  assert.equal(nextPending(items, "3")?.id, "1");
  assert.equal(nextPending([{ id: "1" }], "1"), undefined);
});

const message = (id: string, kind: MessageKind, unread = false, decided?: unknown) => ({
  id,
  kind,
  unread,
  decided,
});
const MESSAGES = [
  message("1", "approval", true),
  message("2", "approval"),
  message("3", "approval", true, DONE),
  message("4", "mention", true),
  message("5", "system", true),
  message("6", "update"),
];

test("标签上的数字：待处理的看过也算，处理完就不算；没有就不写", () => {
  assert.equal(unreadCount(MESSAGES), 4);
  assert.deepEqual(countsOf(MESSAGES), { all: 4, pending: 2, mention: 1 });
  assert.deepEqual(countsOf([message("6", "update")]), {
    all: undefined,
    pending: undefined,
    mention: undefined,
  });
});

test("每个标签里有哪些，刚处理完的先留着", () => {
  const ids = (tab: Parameters<typeof inTab>[1], handled?: ReadonlySet<string>) =>
    inTab(MESSAGES, tab, handled)
      .map(({ id }) => id)
      .join();
  assert.equal(ids("all"), "1,2,3,4,5,6");
  assert.equal(ids("pending"), "1,2");
  assert.equal(ids("pending", new Set(["3"])), "1,2,3");
  assert.equal(ids("mention"), "4");
  assert.equal(ids("system"), "5");
});
