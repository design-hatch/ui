import assert from "node:assert/strict";
import { test } from "node:test";
import {
  accessKeyOf,
  matchAccessKey,
  splitAccessKey,
} from "../packages/desktop/src/parts/access-keys.ts";

test("访问键是名称最后括号里的一个字母或数字", () => {
  assert.equal(accessKeyOf("文件(F)"), "f");
  assert.equal(accessKeyOf("打开…(O)"), "o");
  assert.equal(accessKeyOf("打开(O)…"), "o");
  assert.equal(accessKeyOf("Open (o)..."), "o");
  assert.equal(accessKeyOf("最近的第一个(1)"), "1");
  assert.deepEqual(splitAccessKey("文件(F)"), { before: "文件(", key: "F", after: ")" });
});

test("没写的、括号里不是一个字母的都不算", () => {
  for (const text of ["", "文件", "(文件)", "市集(PDF)", "照片(2) 副本", "Ctrl+N", "文件（F）"]) {
    assert.equal(accessKeyOf(text), "", text);
    assert.equal(splitAccessKey(text), null, text);
  }
});

test("只有一项用这个字母时直接执行", () => {
  assert.deepEqual(matchAccessKey(["n", "", "o"], "o", -1), { index: 2, run: true });
  assert.deepEqual(matchAccessKey(["n", "", "o"], "o", 2), { index: 2, run: true });
});

test("几项撞在一起时轮着停，不执行", () => {
  const keys = ["s", "a", "s", "s"];
  assert.deepEqual(matchAccessKey(keys, "s", -1), { index: 0, run: false });
  assert.deepEqual(matchAccessKey(keys, "s", 0), { index: 2, run: false });
  assert.deepEqual(matchAccessKey(keys, "s", 3), { index: 0, run: false });
});

test("没有这个字母、没按到字母时什么都不做", () => {
  assert.equal(matchAccessKey(["n", ""], "x", -1), null);
  assert.equal(matchAccessKey(["n", ""], "", -1), null);
  assert.equal(matchAccessKey([], "n", -1), null);
});
