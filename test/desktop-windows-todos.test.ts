import assert from "node:assert/strict";
import { test } from "node:test";
import { addTodo, dateText, leftText } from "../apps/showcase-desktop/src/layouts/todos.ts";

const todo = (id: string, done = false) => ({ id, text: id, done });
const ids = (list: readonly { id: string }[]) => list.map(({ id }) => id).join("");

test("日期写成几月几日、周几", () => {
  assert.equal(dateText("2026-12-23 14:30"), "12月23日 周三");
  assert.equal(dateText("2027-01-03 00:00"), "1月3日 周日");
});

test("还剩几件", () => {
  assert.equal(leftText([todo("a"), todo("b", true)]), "还有 1 件事");
  assert.equal(leftText([todo("b", true)]), "都做完了");
  assert.equal(leftText([]), "还没有安排");
});

test("新加的在没做的最后，做完的上面", () => {
  assert.equal(ids(addTodo([todo("a"), todo("b", true)], todo("n"))), "anb");
  assert.equal(ids(addTodo([todo("b", true)], todo("n"))), "nb");
  assert.equal(ids(addTodo([], todo("n"))), "n");
});
