import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isSideways,
  outward,
  type SheetEdge,
  shouldClose,
} from "../packages/base-native/src/sheet-release.ts";

test("拖过面板大小的三分之一才关，正好三分之一不关", () => {
  assert.equal(shouldClose({ distance: 101, velocity: 0, size: 300 }), true);
  assert.equal(shouldClose({ distance: 100, velocity: 0, size: 300 }), false);
  assert.equal(shouldClose({ distance: 40, velocity: 0, size: 300 }), false);
});

test("往外甩得超过每秒 800，没拖够也关", () => {
  assert.equal(shouldClose({ distance: 20, velocity: 801, size: 300 }), true);
  assert.equal(shouldClose({ distance: 20, velocity: 800, size: 300 }), false);
});

test("往里甩不算快，拖得够远照样关", () => {
  assert.equal(shouldClose({ distance: 20, velocity: -2000, size: 300 }), false);
  assert.equal(shouldClose({ distance: 200, velocity: -2000, size: 300 }), true);
});

test("面板没往外动过，甩得再快也不关", () => {
  assert.equal(shouldClose({ distance: 0, velocity: 2000, size: 300 }), false);
  assert.equal(shouldClose({ distance: -30, velocity: 2000, size: 300 }), false);
});

test("往外是哪边由贴着的那条边定", () => {
  const cases: [SheetEdge, number, number][] = [
    ["bottom", 0, 50],
    ["top", 0, -50],
    ["left", -50, 0],
    ["right", 50, 0],
  ];
  for (const [edge, x, y] of cases) {
    assert.equal(outward(edge, x, y), 50, edge);
    assert.equal(outward(edge, -x, -y), -50, edge);
  }
});

test("只看滑动的那个方向，另一个方向动多少不管", () => {
  assert.equal(outward("bottom", 200, 5), 5);
  assert.equal(outward("left", -5, 200), 5);
  assert.equal(isSideways("bottom"), false);
  assert.equal(isSideways("left"), true);
});
