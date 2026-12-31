import assert from "node:assert/strict";
import { test } from "node:test";
import { pullDown } from "../packages/base-native/src/list/internal/pull-distance.ts";

test("手指走两份，内容走一份", () => {
  assert.deepEqual(pullDown({ translation: 90, from: 10, held: 0, offset: 0 }), {
    held: 40,
    from: 10,
  });
});

test("列表还没滚到顶时留给列表滚，滚到顶以后从那里开始算", () => {
  assert.deepEqual(pullDown({ translation: 90, from: 10, held: 0, offset: 30 }), {
    held: 0,
    from: 90,
  });
});

test("已经撑开时列表报了位置也接着算；推回去就收起，重新开始", () => {
  assert.equal(pullDown({ translation: 90, from: 10, held: 30, offset: 2 }).held, 40);
  assert.deepEqual(pullDown({ translation: 5, from: 10, held: 30, offset: 0 }), {
    held: 0,
    from: 5,
  });
});
