import assert from "node:assert/strict";
import { test } from "node:test";
import {
  record,
  redo,
  settle,
  startHistory,
  undo,
} from "../apps/showcase-desktop/src/layouts/canvas-history.ts";

test("撤销再重做，回到同一个样子", () => {
  const two = record(record(startHistory("a"), "b"), "c");
  assert.equal(undo(two).now, "b");
  assert.equal(undo(undo(two)).now, "a");
  assert.equal(undo(undo(undo(two))).now, "a");
  assert.equal(redo(undo(two)).now, "c");
  assert.equal(redo(two).now, "c");
});

test("撤销以后又改了，就不能重做", () => {
  const next = record(undo(record(startHistory("a"), "b")), "x");
  assert.equal(redo(next).now, "x");
  assert.equal(undo(next).now, "a");
});

test("同一个框里连着写几个字算一步，写完再写另算", () => {
  const typed = record(record(startHistory("a"), "b", "x"), "c", "x");
  assert.equal(undo(typed).now, "a");
  assert.equal(undo(record(settle(typed), "d", "x")).now, "c");
  assert.equal(undo(record(typed, "d", "y")).now, "c");
});

test("没有变的不算一步", () => {
  const start = startHistory("a");
  assert.equal(record(start, "a"), start);
});
