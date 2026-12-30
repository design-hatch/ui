import assert from "node:assert/strict";
import { test } from "node:test";
import { isInactive, touchSlop } from "../packages/base-native/src/press-state.ts";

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
  assert.equal(touchSlop(), undefined);
});
