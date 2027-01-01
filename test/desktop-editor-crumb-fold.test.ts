import assert from "node:assert/strict";
import { test } from "node:test";
import { foldByCount, foldByWidth, leastWidth } from "../packages/desktop/src/parts/crumb-fold.ts";

const box = { step: 16, more: 28, folded: false };

test("超过 4 级，只留第一级和最后两级", () => {
  assert.deepEqual([0, 1, 4, 5, 8].map(foldByCount), [0, 0, 0, 2, 5]);
});

test("放得下时不收", () => {
  // 100 × 4 + 16 × 3
  assert.equal(foldByWidth([100, 100, 100, 100], { ...box, room: 448 }), 0);
  assert.equal(foldByWidth([100, 100, 100, 100], { ...box, room: 447.4 }), 0);
});

test("放不下时从第一级后面收起，省略号也占地方", () => {
  // 收一级：100 × 3 + 28 + 16 × 3 = 376；收两级：100 × 2 + 28 + 16 × 2 = 260
  assert.equal(foldByWidth([100, 100, 100, 100], { ...box, room: 440 }), 1);
  assert.equal(foldByWidth([100, 100, 100, 100], { ...box, room: 376 }), 1);
  assert.equal(foldByWidth([100, 100, 100, 100], { ...box, room: 370 }), 2);
  assert.equal(foldByWidth([100, 100, 100], { ...box, folded: true, room: 376 }), 0);
  assert.equal(foldByWidth([100, 100, 100], { ...box, folded: true, room: 300 }), 1);
});

test("第一级和当前的一级总是留着", () => {
  assert.equal(foldByWidth([100, 100, 100, 100], { ...box, room: 0 }), 2);
  assert.equal(foldByWidth([100, 100], { ...box, room: 0 }), 0);
  assert.equal(foldByWidth([100], { ...box, room: 0 }), 0);
  assert.equal(foldByWidth([], { ...box, room: 0 }), 0);
});

test("最窄剩第一级、省略号和当前的一级", () => {
  assert.equal(leastWidth([56, 36, 36, 56], box), 56 + 16 + 28 + 16 + 56);
  assert.equal(leastWidth([56, 56], box), 56 + 16 + 56);
  assert.equal(leastWidth([36], box), 36);
  assert.equal(leastWidth([], box), 0);
});
