import assert from "node:assert/strict";
import { test } from "node:test";
import { indexAt } from "../packages/base-native/src/list/internal/index-at.ts";

const bar = { height: 196, padding: 8, count: 10 };

test("手指在哪一项上，两头的空处和外面按头尾算", () => {
  assert.equal(indexAt(8, bar), 0);
  assert.equal(indexAt(25.9, bar), 0);
  assert.equal(indexAt(26, bar), 1);
  assert.equal(indexAt(187, bar), 9);
  assert.equal(indexAt(-40, bar), 0);
  assert.equal(indexAt(400, bar), 9);
});

test("屏幕矮、字母变矮时跟着算", () => {
  assert.equal(indexAt(26, { ...bar, height: 106 }), 2);
});
