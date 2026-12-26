import assert from "node:assert/strict";
import { test } from "node:test";
import { edgeSpeed } from "../apps/showcase-admin/src/layouts/drag-edge.ts";
import {
  inStage,
  isMove,
  nextId,
  nudge,
  place,
  placeOf,
  putBack,
  type Spot,
  spotAt,
} from "../apps/showcase-admin/src/layouts/task-order.ts";

const TASKS = [
  { id: "A-1", stage: "todo" },
  { id: "A-2", stage: "todo" },
  { id: "B-1", stage: "doing" },
  { id: "A-3", stage: "todo" },
];
const show = (tasks: readonly { id: string; stage: string }[]) =>
  ["todo", "doing", "done"].map((stage) =>
    inStage(tasks, stage)
      .map(({ id }) => id)
      .join(),
  );
const put = (id: string, spot: Spot) => show(place(TASKS, id, spot));

test("挪到另一列：在谁前面、在谁后面、放最后", () => {
  assert.deepEqual(put("A-1", { stage: "doing", before: "B-1" }), ["A-2,A-3", "A-1,B-1", ""]);
  assert.deepEqual(put("A-1", { stage: "doing", after: "B-1" }), ["A-2,A-3", "B-1,A-1", ""]);
  assert.deepEqual(put("A-1", { stage: "done" }), ["A-2,A-3", "B-1", "A-1"]);
});

test("同一列里换顺序", () => {
  assert.deepEqual(put("A-3", { stage: "todo", before: "A-1" }), ["A-3,A-1,A-2", "B-1", ""]);
  assert.deepEqual(put("A-1", { stage: "todo", after: "A-2" }), ["A-2,A-1,A-3", "B-1", ""]);
});

test("旁边那张换了列，就看另一边的，都不在就放最后；卡片没了就不动", () => {
  assert.deepEqual(put("A-1", { stage: "todo", before: "B-1", after: "A-2" }), [
    "A-2,A-1,A-3",
    "B-1",
    "",
  ]);
  assert.deepEqual(put("A-1", { stage: "todo", before: "没有" }), ["A-2,A-3,A-1", "B-1", ""]);
  assert.deepEqual(put("没有", { stage: "done" }), show(TASKS));
});

test("照 placeOf 记下的能放回原处", () => {
  for (const { id } of TASKS) {
    const from = placeOf(TASKS, id);
    assert.ok(from);
    assert.deepEqual(show(putBack(place(TASKS, id, { stage: "done" }), id, from)), show(TASKS), id);
  }
  assert.equal(placeOf(TASKS, "没有"), undefined);
});

test("连着拖走两张都没存上，不管先退回哪一张，先后都和原来一样", () => {
  const first = placeOf(TASKS, "A-1");
  const once = place(TASKS, "A-1", { stage: "done" });
  const second = placeOf(once, "A-2");
  assert.ok(first && second);
  const twice = place(once, "A-2", { stage: "done" });
  assert.deepEqual(show(putBack(putBack(twice, "A-1", first), "A-2", second)), show(TASKS));
  assert.deepEqual(show(putBack(putBack(twice, "A-2", second), "A-1", first)), show(TASKS));
});

test("上移、下移按看得见的算，到头了没有", () => {
  assert.deepEqual(nudge(TASKS, "A-2", -1), { stage: "todo", before: "A-1" });
  assert.deepEqual(nudge(TASKS, "A-2", 1), { stage: "todo", after: "A-3" });
  assert.equal(nudge(TASKS, "A-1", -1), undefined);
  assert.equal(nudge(TASKS, "B-1", 1), undefined);
  // 筛掉了 A-2，A-3 上移一格就到 A-1 前面
  const shown = TASKS.filter(({ id }) => id !== "A-2");
  assert.deepEqual(nudge(shown, "A-3", -1), { stage: "todo", before: "A-1" });
});

test("过了一张的一半，就排到它后面", () => {
  const cards = [
    { id: "A-1", top: 100, height: 100 },
    { id: "A-2", top: 208, height: 100 },
  ];
  assert.deepEqual(spotAt("todo", cards, 149), { stage: "todo", before: "A-1" });
  assert.deepEqual(spotAt("todo", cards, 150), { stage: "todo", before: "A-2" });
  assert.deepEqual(spotAt("todo", cards, 400), { stage: "todo", after: "A-2" });
  assert.deepEqual(spotAt("todo", [], 400), { stage: "todo", after: undefined });
});

test("放回原来的位置不算挪动", () => {
  assert.equal(isMove(TASKS, "A-2", { stage: "todo", before: "A-3" }), false);
  assert.equal(isMove(TASKS, "A-3", { stage: "todo", after: "A-2" }), false);
  assert.equal(isMove(TASKS, "A-2", { stage: "todo", before: "A-1" }), true);
  assert.equal(isMove(TASKS, "A-2", { stage: "done" }), true);
});

test("新的一张接着最大的编号", () => {
  assert.equal(nextId([{ id: "HD-9" }, { id: "HD-110" }, { id: "HD-21" }]), "HD-111");
  assert.equal(nextId([]), "T-1");
});

test("拖到边上才滚，越靠边越快，出了边最快", () => {
  assert.equal(edgeSpeed(300, 100, 500), 0);
  assert.ok(edgeSpeed(480, 100, 500) > 0);
  assert.ok(edgeSpeed(495, 100, 500) > edgeSpeed(480, 100, 500));
  assert.equal(edgeSpeed(600, 100, 500), edgeSpeed(500, 100, 500));
  assert.equal(edgeSpeed(120, 100, 500), -edgeSpeed(480, 100, 500));
  // 只有 40 高的一块，中间也不滚
  assert.equal(edgeSpeed(20, 0, 40), 0);
});
