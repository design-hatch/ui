import assert from "node:assert/strict";
import { test } from "node:test";
import { findJsonError, formatJson } from "../registry/admin/ui/json-text.ts";

test("没有错、还没写内容时，不报错", () => {
  for (const source of ["", " \n ", "{}", "[]", "1", '{"a": [1, -2.5e3, true, null, "\\n"]}'])
    assert.equal(findJsonError(source), undefined, source);
});

test("说清哪一行、为什么错", () => {
  const cases: [source: string, line: number, message: string][] = [
    ['{\n  "a": 1\n  "b": 2\n}', 2, "第 2 行末尾缺少逗号"],
    ['{"a": 1 "b": 2}', 1, "第 1 行中间缺少逗号"],
    ['{\n  "a": 1,\n}', 2, "第 2 行末尾多了一个逗号"],
    ["[1,,2]", 1, "第 1 行多了一个逗号"],
    ['{\n  "a" 1\n}', 2, "第 2 行的名称后面缺少冒号"],
    ['{\n  "a":\n}', 2, "第 2 行后面缺少内容"],
    ["{\n  a: 1\n}", 2, "第 2 行的文字要加双引号"],
    ["{\n  1: 1\n}", 2, "第 2 行的名称要加双引号"],
    ['{\n  "a: 1\n}', 2, "第 2 行的引号没有成对"],
    ['{\n  "a": 1', 1, "第 1 行的 { 后面缺少对应的 }"],
    ['{\n  "a": [1, 2\n}', 3, "第 3 行的 } 和第 2 行的 [ 对不上"],
    ["{'a': 1}", 1, "第 1 行用了单引号，换成双引号"],
    ["{“a”: 1}", 1, "第 1 行用了中文引号，换成英文的双引号"],
    ['{"a": 1，"b": 2}', 1, "第 1 行用了中文标点，换成英文的"],
    ['{\n  "a": 1 // 说明\n}', 2, "第 2 行是注释，JSON 里不能写"],
    ['{"a": 01}', 1, "第 1 行的数字写得不对"],
    ['{"a": "\\x"}', 1, "第 1 行的引号里有写错的反斜杠或制表符"],
    ["{}\n{}", 2, "第 2 行多了内容，最外层只能有一个 { } 或 [ ]"],
  ];
  for (const [source, line, message] of cases)
    assert.deepEqual(findJsonError(source), { line, message }, source);
});

test("格式化只动空白，长数字和 1.0 不变", () => {
  const source = '{"id":12345678901234567890,"rate":1.0,"tags":["a:b, c",{}],"none":[]}';
  const formatted = formatJson(source);
  assert.equal(
    formatted,
    `{
  "id": 12345678901234567890,
  "rate": 1.0,
  "tags": [
    "a:b, c",
    {}
  ],
  "none": []
}`,
  );
  assert.equal(formatJson(formatted), formatted);
  assert.equal(formatJson(""), "");
});
