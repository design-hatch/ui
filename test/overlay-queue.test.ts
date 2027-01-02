import assert from "node:assert/strict";
import { test } from "node:test";
import {
  cancelLeaving,
  markGone,
  startLeaving,
  waitTurn,
} from "../packages/base-native/src/internal/overlay-queue.ts";

/** 一个要出现的浮层。shown 是轮到过几次，blocked 是被一个开着的挡住、要提示几次 */
function overlay({ nested = false, stacks = false } = {}) {
  const key = {};
  const state = {
    key,
    shown: 0,
    blocked: 0,
    cancel: () => {},
    ask: () => {
      state.cancel = waitTurn(key, {
        nested,
        stacks,
        onTurn: () => {
          state.shown += 1;
        },
        onBlocked: () => {
          state.blocked += 1;
        },
      });
    },
    /** 收起并撤完 */
    close: () => {
      state.cancel();
      startLeaving(key);
      markGone(key);
    },
  };
  state.ask();
  return state;
}

test("前面没有浮层，马上出现", () => {
  const sheet = overlay();
  assert.equal(sheet.shown, 1);
  assert.equal(sheet.blocked, 0);
  sheet.close();
});

test("并排同时开：第二个等第一个撤完再出现，只出现一次", () => {
  const sheet = overlay();
  const dialog = overlay();
  assert.equal(dialog.shown, 0);
  startLeaving(sheet.key);
  assert.equal(dialog.shown, 0);
  markGone(sheet.key);
  markGone(sheet.key);
  assert.equal(dialog.shown, 1);
  dialog.close();
});

test("并排开了三个，按先后一个一个出现", () => {
  const [first, second, third] = [overlay(), overlay(), overlay()];
  first.close();
  assert.deepEqual([second.shown, third.shown], [1, 0]);
  second.close();
  assert.equal(third.shown, 1);
  third.close();
});

test("嵌套的不受开着的影响", () => {
  const sheet = overlay();
  const dialog = overlay({ nested: true });
  const menu = overlay({ nested: true });
  assert.deepEqual([dialog.shown, menu.shown], [1, 1]);
  assert.deepEqual([dialog.blocked, menu.blocked], [0, 0]);
  menu.close();
  dialog.close();
  sheet.close();
});

test("嵌套的撤完，外面等着的还不能出现，要等最外层的也撤完", () => {
  const sheet = overlay();
  const dialog = overlay({ nested: true });
  const waiting = overlay();
  dialog.close();
  assert.equal(waiting.shown, 0);
  sheet.close();
  assert.equal(waiting.shown, 1);
  waiting.close();
});

test("嵌套的也要等正在离开的撤完", () => {
  const sheet = overlay();
  const first = overlay({ nested: true });
  startLeaving(first.key);
  const second = overlay({ nested: true });
  assert.equal(second.shown, 0);
  markGone(first.key);
  assert.equal(second.shown, 1);
  second.close();
  sheet.close();
});

test("几个一起离开，等最后一个撤完", () => {
  const sheet = overlay();
  const inner = overlay({ nested: true });
  startLeaving(sheet.key);
  startLeaving(inner.key);
  const dialog = overlay();
  markGone(sheet.key);
  assert.equal(dialog.shown, 0);
  markGone(inner.key);
  assert.equal(dialog.shown, 1);
  dialog.close();
});

test("等的时候被关掉，就不再出现，也不挡后面的", () => {
  const sheet = overlay();
  const dialog = overlay();
  const next = overlay();
  dialog.cancel();
  markGone(dialog.key);
  assert.equal(next.shown, 0);
  sheet.close();
  assert.equal(dialog.shown, 0);
  assert.equal(next.shown, 1);
  next.close();
});

test("轮到了、还没显示就被关掉，后面的接着出现", () => {
  const sheet = overlay();
  const next = overlay();
  sheet.cancel();
  markGone(sheet.key);
  assert.equal(next.shown, 1);
  next.close();
});

test("开着的整个被卸载，后面的照样出现", () => {
  const sheet = overlay();
  const dialog = overlay();
  sheet.cancel();
  startLeaving(sheet.key);
  assert.equal(dialog.shown, 0);
  markGone(sheet.key);
  assert.equal(dialog.shown, 1);
  dialog.close();
});

test("离开到一半又打开，后面的接着等，等到它下次撤完", () => {
  const sheet = overlay();
  startLeaving(sheet.key);
  const dialog = overlay();
  cancelLeaving(sheet.key);
  sheet.ask();
  assert.equal(sheet.shown, 2);
  assert.equal(dialog.shown, 0);
  sheet.close();
  assert.equal(dialog.shown, 1);
  dialog.close();
});

test("内容已经卸载、窗口还没撤完时又打开，排到等着的后面", () => {
  const sheet = overlay();
  startLeaving(sheet.key);
  const dialog = overlay();
  sheet.ask();
  assert.equal(sheet.shown, 1);
  markGone(sheet.key);
  assert.deepEqual([dialog.shown, sheet.shown], [1, 1]);
  dialog.close();
  assert.equal(sheet.shown, 2);
  sheet.close();
});

test("被开着的挡住才提示，前面的正在离开时不提示", () => {
  const sheet = overlay();
  const blocked = overlay();
  assert.equal(blocked.blocked, 1);
  blocked.cancel();
  startLeaving(sheet.key);
  const next = overlay();
  assert.equal(next.blocked, 0);
  markGone(sheet.key);
  assert.deepEqual([blocked.shown, next.shown], [0, 1]);
  next.close();
});

// 下面是能叠起来的系统（Android）

test("能叠：一个一直开着，后面最外层的马上出现，也不提示", () => {
  const left = overlay({ stacks: true });
  const [sheet, dialog] = [overlay({ stacks: true }), overlay({ stacks: true })];
  assert.deepEqual([sheet.shown, dialog.shown], [1, 1]);
  assert.deepEqual([sheet.blocked, dialog.blocked], [0, 0]);
  dialog.close();
  sheet.close();
  const again = overlay({ stacks: true });
  assert.equal(again.shown, 1);
  again.close();
  left.close();
});

test("能叠：仍要等正在离开的撤完，几个一起离开就等最后一个", () => {
  const left = overlay({ stacks: true });
  const [first, second] = [overlay({ stacks: true }), overlay({ stacks: true })];
  startLeaving(first.key);
  startLeaving(second.key);
  const next = overlay({ stacks: true });
  markGone(first.key);
  assert.equal(next.shown, 0);
  markGone(second.key);
  assert.equal(next.shown, 1);
  assert.equal(next.blocked, 0);
  next.close();
  left.close();
});

test("能叠：几个一起等的，撤完以后都出现；等的时候被关掉的不出现", () => {
  const sheet = overlay({ stacks: true });
  startLeaving(sheet.key);
  const [first, canceled, last] = [
    overlay({ stacks: true }),
    overlay({ stacks: true }),
    overlay({ stacks: true }),
  ];
  canceled.cancel();
  markGone(canceled.key);
  assert.deepEqual([first.shown, last.shown], [0, 0]);
  markGone(sheet.key);
  assert.deepEqual([first.shown, canceled.shown, last.shown], [1, 0, 1]);
  first.close();
  last.close();
});
