import assert from "node:assert/strict";
import { test } from "node:test";
import {
  allSides,
  isInactive,
  sweptSideways,
  touchSlop,
} from "../packages/base-native/src/press/internal/press-state.ts";

test("平时和没做成时能点", () => {
  assert.equal(isInactive({ pressable: true }), false);
  assert.equal(isInactive({ status: "idle", pressable: true }), false);
  assert.equal(isInactive({ status: "failed", pressable: true }), false);
});

test("正在做时不能点", () => {
  assert.equal(isInactive({ status: "loading", pressable: true }), true);
});

test("做完了：传了 onPress 能点，没传不能点", () => {
  assert.equal(isInactive({ status: "done", pressable: true }), false);
  assert.equal(isInactive({ status: "done", pressable: false }), true);
});

test("禁用时，做到哪一步都不能点", () => {
  for (const status of ["idle", "loading", "done", "failed"] as const) {
    assert.equal(isInactive({ disabled: true, status, pressable: true }), true);
  }
});

test("平时没传 onPress 不算不能点", () => {
  assert.equal(isInactive({ pressable: false }), false);
});

test("点按区域补到 48", () => {
  assert.equal(touchSlop(32), 8);
  assert.equal(touchSlop(40), 4);
  assert.equal(touchSlop(48), undefined);
  assert.equal(touchSlop(56), undefined);
});

test("项目把控件改矮，按实际高度补", () => {
  assert.equal(touchSlop(24), 12);
  assert.equal(touchSlop(43.5), 2.25);
});

test("还没量到高度时，补得不比任何高度少", () => {
  const before = touchSlop() ?? 0;
  for (const height of [0, 24, 32, 40, 48]) assert.ok(before >= (touchSlop(height) ?? 0));
});

test("取整差一点点的当作够高", () => {
  assert.equal(touchSlop(47.95), undefined);
  assert.equal(touchSlop(48.05), undefined);
});

test("补多少写成四边，换一个大小时 React Native 才认得出变了", () => {
  assert.deepEqual(allSides(8), { top: 8, bottom: 8, left: 8, right: 8 });
  assert.equal(allSides(undefined), undefined);
});

test("条目横着走过 10 不算点击；斜着更偏竖的留给滚动", () => {
  assert.equal(sweptSideways(-10, 0), false);
  assert.equal(sweptSideways(-11, 0), true);
  assert.equal(sweptSideways(11, 10), true);
  assert.equal(sweptSideways(-20, 20), false);
  assert.equal(sweptSideways(-20, 30), false);
});
