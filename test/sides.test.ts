import assert from "node:assert/strict";
import { test } from "node:test";
import { contentSides } from "../packages/mobile/src/parts/content-sides.ts";

const sides = (width: number, insets: { left?: number; right?: number } = {}, gap = 16) => {
  const { paddingLeft, paddingRight } = contentSides({
    width,
    insets: { left: 0, right: 0, ...insets },
    wide: 600,
    widest: 560,
    gap,
  });
  return [paddingLeft, paddingRight];
};

test("不够宽时铺满，只留自己的边距", () => {
  assert.deepEqual(sides(390), [16, 16]);
  assert.deepEqual(sides(599), [16, 16]);
  assert.deepEqual(sides(390, {}, 0), [0, 0]);
});

test("够宽时居中，边距另外加", () => {
  assert.deepEqual(sides(600), [36, 36]);
  assert.deepEqual(sides(840), [156, 156]);
});

test("左右有安全区时让开；居中已经让够的不再多让", () => {
  assert.deepEqual(sides(390, { right: 84 }), [16, 100]);
  assert.deepEqual(sides(600, { left: 10, right: 84 }), [36, 100]);
  assert.deepEqual(sides(840, { right: 84 }), [156, 156]);
});
