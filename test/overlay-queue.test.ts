import assert from "node:assert/strict";
import { test } from "node:test";
import {
  cancelLeaving,
  finishLeaving,
  startLeaving,
  whenClear,
} from "../packages/mobile-soft/src/parts/overlay-queue.ts";

/** 记下有没有轮到它 */
function wait() {
  const state = { shown: 0, cancel: () => {} };
  state.cancel = whenClear(() => {
    state.shown += 1;
  });
  return state;
}

test("没有正在离开的浮层，马上出现", () => {
  assert.equal(wait().shown, 1);
});

test("有正在离开的，等它撤完再出现，只出现一次", () => {
  const sheet = {};
  startLeaving(sheet);
  const dialog = wait();
  assert.equal(dialog.shown, 0);
  finishLeaving(sheet);
  finishLeaving(sheet);
  assert.equal(dialog.shown, 1);
});

test("几个一起离开，等最后一个撤完", () => {
  const [outer, inner] = [{}, {}];
  startLeaving(outer);
  startLeaving(inner);
  const dialog = wait();
  finishLeaving(inner);
  assert.equal(dialog.shown, 0);
  finishLeaving(outer);
  assert.equal(dialog.shown, 1);
});

test("等的时候取消了，就不再出现", () => {
  const sheet = {};
  startLeaving(sheet);
  const dialog = wait();
  dialog.cancel();
  finishLeaving(sheet);
  assert.equal(dialog.shown, 0);
});

test("离开到一半又打开，后面的接着等，等到它下次撤完", () => {
  const sheet = {};
  startLeaving(sheet);
  const dialog = wait();
  cancelLeaving(sheet);
  finishLeaving(sheet);
  assert.equal(dialog.shown, 0);
  startLeaving(sheet);
  finishLeaving(sheet);
  assert.equal(dialog.shown, 1);
});
