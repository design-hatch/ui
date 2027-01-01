import assert from "node:assert/strict";
import { test } from "node:test";
import { type Edit, keepsEdit, settleEdit } from "../packages/desktop/src/parts/draft-rules.ts";

/** 只认两位数 */
const read = (text: string) => (/^\d\d$/.test(text) ? Number(text) : null);
const settle = (edit: Edit<number>, value: number | null, keepWrong = true) =>
  settleEdit(edit, value, read, keepWrong);

test("外面换了值，写了一半的不留；自己刚改的留着", () => {
  assert.equal(keepsEdit({ before: 10, draft: "5" }, 20), false);
  // 写的正好和新的一样，也是别处改的
  assert.equal(keepsEdit({ before: 10, draft: "20" }, 20), false);
  assert.equal(keepsEdit({ before: 10, draft: "xyz", wrong: true }, null), false);
  assert.equal(keepsEdit({ before: 10, draft: "20", sent: 20 }, 20), true);
  // 改过以后又被别处换掉，例如撤销
  assert.equal(keepsEdit({ before: 10, draft: "20", sent: 20 }, 10), false);
});

test("写完了，和开始改之前不一样才记一步", () => {
  assert.deepEqual(settle({ before: 10, draft: "20" }, 10), {
    found: 20,
    commit: 20,
    wrong: false,
  });
  assert.equal(settle({ before: 10, draft: "10" }, 10).commit, null);
  assert.equal(settle({ before: null, draft: "20" }, null).commit, 20);
  // 按 ↑↓ 加减，没有写字
  assert.equal(settle({ before: 10, sent: 13 }, 13).commit, 13);
});

test("认不出来：标红或者换回去，已经换过的值照样记", () => {
  assert.deepEqual(settle({ before: 10, draft: "x" }, 10), {
    found: null,
    commit: null,
    wrong: true,
  });
  assert.equal(settle({ before: 10, draft: "x" }, 10, false).wrong, false);
  assert.equal(settle({ before: 10, draft: " " }, 10).wrong, false);
  assert.deepEqual(settle({ before: 10, draft: "201", sent: 20 }, 20), {
    found: null,
    commit: 20,
    wrong: true,
  });
});
