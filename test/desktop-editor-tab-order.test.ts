import assert from "node:assert/strict";
import { test } from "node:test";
import {
  cycleTab,
  dragTab,
  giveWay,
  moveTab,
  nextTab,
} from "../packages/desktop/src/parts/tab-order.ts";

const TABS = ["a", "b", "c", "d"];
/** 四个宽 184、间隔 4 的标签 */
const BOXES = TABS.map((_, index) => ({ left: index * 188, width: 184 }));

test("挪动一个标签，其他的顺序不变", () => {
  assert.deepEqual(moveTab(TABS, 0, 2), ["b", "c", "a", "d"]);
  assert.deepEqual(moveTab(TABS, 3, 0), ["d", "a", "b", "c"]);
  assert.deepEqual(moveTab(TABS, 1, 1), TABS);
  assert.deepEqual(moveTab(TABS, 2, 9), ["a", "b", "d", "c"]);
  assert.deepEqual(moveTab(TABS, 2, -5), ["c", "a", "b", "d"]);
  assert.deepEqual(moveTab(TABS, 7, 0), TABS);
  assert.deepEqual(moveTab([], 0, 0), []);
});

test("过了旁边那个的一半才换位置", () => {
  assert.deepEqual(dragTab(BOXES, 1, 90), { shift: 90, to: 1 });
  assert.deepEqual(dragTab(BOXES, 1, 100), { shift: 100, to: 2 });
  assert.deepEqual(dragTab(BOXES, 1, -90), { shift: -90, to: 1 });
  assert.deepEqual(dragTab(BOXES, 1, -100), { shift: -100, to: 0 });
  assert.deepEqual(dragTab(BOXES, 0, 300), { shift: 300, to: 2 });
});

test("拖不出这一条的两头", () => {
  assert.deepEqual(dragTab(BOXES, 1, -9999), { shift: -188, to: 0 });
  assert.deepEqual(dragTab(BOXES, 1, 9999), { shift: 376, to: 3 });
  assert.deepEqual(dragTab(BOXES.slice(0, 1), 0, 500), { shift: 0, to: 0 });
  assert.deepEqual(dragTab([], 0, 500), { shift: 0, to: 0 });
});

test("宽窄不一样时也按一半算", () => {
  const boxes = [
    { left: 0, width: 120 },
    { left: 124, width: 184 },
    { left: 312, width: 120 },
  ];
  // 窄的往右拖：右边碰到第二个的一半（216）就换
  assert.equal(dragTab(boxes, 0, 95).to, 0);
  assert.equal(dragTab(boxes, 0, 97).to, 1);
});

test("中间的往空出来的那边让", () => {
  const ways = (from: number, to: number) => TABS.map((_, index) => giveWay(index, from, to, 188));
  assert.deepEqual(ways(0, 2), [0, -188, -188, 0]);
  assert.deepEqual(ways(3, 1), [0, 188, 188, 0]);
  assert.deepEqual(ways(1, 1), [0, 0, 0, 0]);
});

test("关掉当前的换到右边，没有右边就左边", () => {
  assert.equal(nextTab(TABS, "b", "b"), "c");
  assert.equal(nextTab(TABS, "d", "d"), "c");
  assert.equal(nextTab(TABS, "a", "d"), "a");
  assert.equal(nextTab(["a"], "a", "a"), undefined);
});

test("往后、往前换一个，到头接着来", () => {
  assert.equal(cycleTab(TABS, "d", 1), "a");
  assert.equal(cycleTab(TABS, "a", -1), "d");
  assert.equal(cycleTab(TABS, "没有了", 1), "a");
  assert.equal(cycleTab(TABS, "没有了", -1), "d");
  assert.equal(cycleTab([], "a", 1), undefined);
  assert.equal(cycleTab(["a"], "a", 1), "a");
});
