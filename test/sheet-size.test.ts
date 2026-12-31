import assert from "node:assert/strict";
import { test } from "node:test";
import { sheetSize } from "../packages/base-native/src/overlay/internal/sheet-size.ts";

const NONE = { top: 0, left: 0, right: 0 };
const sides = (width: number, insets: { left?: number; right?: number }) => {
  const { paddingLeft, paddingRight } = sheetSize({
    window: { width, height: 800 },
    insets: { ...NONE, ...insets },
    widest: 560,
  });
  return [paddingLeft, paddingRight];
};

test("最高是窗口高的九成", () => {
  const size = sheetSize({ window: { width: 390, height: 800 }, insets: NONE, widest: 560 });
  assert.equal(size.maxHeight, 720);
});

test("普通手机没有左右安全区，内容不用让", () => {
  assert.deepEqual(sides(390, {}), [0, 0]);
});

test("没到最宽时，左右安全区整个让开", () => {
  assert.deepEqual(sides(500, { left: 20, right: 84 }), [20, 84]);
  assert.deepEqual(sides(560, { right: 84 }), [0, 84]);
});

test("居中以后空出来的够让就不再让，不够的才补", () => {
  // 两边各空 20
  assert.deepEqual(sides(600, { left: 20, right: 84 }), [0, 64]);
  // 两边各空 140
  assert.deepEqual(sides(840, { left: 20, right: 84 }), [0, 0]);
});
