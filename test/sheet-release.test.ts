import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isSideways,
  outward,
  type SheetEdge,
  type SheetPull,
  shouldClose,
  splitPull,
} from "../packages/base-native/src/internal/sheet-release.ts";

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

/** 手指一路走过 path（离按下处多远），返回每一步面板拖出多少。top 是手指走到多远时列表正好滚到顶 */
function drag(path: readonly number[], { touchingList = true, top = 0 } = {}) {
  let state: SheetPull = { taken: 0, pulled: 0 };
  return path.map((moved) => {
    state = splitPull(state, { moved, touchingList, atTop: moved >= top });
    return state.pulled;
  });
}

test("按在标题栏上，列表滚到哪都是拖面板，往里推不动", () => {
  assert.deepEqual(
    drag([10, 40, 20, -30, 15], { touchingList: false, top: 999 }),
    [10, 40, 20, 0, 15],
  );
});

test("按在滚到顶的列表上往下拖，拖的是面板", () => {
  assert.deepEqual(drag([10, 40, 90]), [10, 40, 90]);
});

test("列表还没滚到顶时先滚列表，到顶以后接着往下的才归面板", () => {
  assert.deepEqual(drag([20, 60, 100, 130, 180], { top: 101 }), [0, 0, 0, 30, 80]);
});

test("面板拖出来以后往回推，先收面板，收完再滚列表", () => {
  assert.deepEqual(drag([40, 10, -20, -60]), [40, 10, 0, 0]);
});

test("内容不到一屏、滚不动的：往上推过再往下拖，面板马上跟手", () => {
  assert.deepEqual(drag([-20, -50, -30, 0], { top: -Infinity }), [0, 0, 20, 50]);
});
