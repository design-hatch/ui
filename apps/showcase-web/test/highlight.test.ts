import assert from "node:assert/strict";
import { test } from "node:test";
import { splitHits } from "../src/layouts/highlight.ts";

/** 命中的用 [] 括起来，好比对 */
const marked = (text: string, terms: string[]) =>
  splitHits(text, terms)
    .map(({ text: piece, hit }) => (hit ? `[${piece}]` : piece))
    .join("");

test("命中的词标出来，其余原样", () => {
  assert.equal(marked("除了邀请成员还要做什么", ["邀请成员"]), "除了[邀请成员]还要做什么");
  assert.equal(marked("邀请成员", ["邀请成员"]), "[邀请成员]");
  assert.equal(marked("怎么开发票", ["邀请"]), "怎么开发票");
});

test("几个词重叠时先认长的", () => {
  assert.equal(marked("取消邀请，再邀请成员", ["邀请", "邀请成员"]), "取消[邀请]，再[邀请成员]");
});

test("不分大小写，写出来的还是原文", () => {
  assert.equal(marked("用 API 邀请", ["api"]), "用 [API] 邀请");
});

test("词里的符号只当成字，空的词不算", () => {
  assert.equal(marked("C++ (新版)", ["c++", "(新"]), "[C++] [(新]版)");
  assert.equal(marked("a.b axb", ["a.b"]), "[a.b] axb");
  assert.equal(marked("邀请成员", ["", "  "]), "邀请成员");
});
