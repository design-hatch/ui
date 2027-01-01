import assert from "node:assert/strict";
import { test } from "node:test";
import { splitName } from "../packages/desktop/src/common/file-name.ts";
import { labelParts } from "../packages/desktop/src/parts/label-parts.ts";

const parts = (name: string, folder = false) => labelParts(splitName(name, folder), folder);

test("文件留最后两个字和后缀", () => {
  assert.deepEqual(parts("新版首页改版方案终稿.docx"), {
    head: "新版首页改版方案",
    tail: "终稿.docx",
  });
});

test("文件夹留最后两个字，名称里的点不当成后缀", () => {
  assert.deepEqual(parts("2025.旧资料", true), { head: "2025.旧", tail: "资料" });
});

test("没有后缀的普通标题、后缀太长的，照常截掉后面", () => {
  for (const name of ["第 1.5 节的内容", "关于下周的安排", "备份.sparsebundle"])
    assert.deepEqual(parts(name), { head: name, tail: "" });
});

test("很短的不拆开，拼起来总是原来的名称", () => {
  assert.deepEqual(parts("终稿.md"), { head: "终稿", tail: ".md" });
  for (const name of ["", "a.md", "会议记录.md", " 两头有空格 .md", ".gitignore"])
    for (const folder of [false, true]) {
      const { head, tail } = parts(name, folder);
      assert.equal(head + tail, name);
    }
});

test("表情不会拆成两半", () => {
  assert.equal(parts("旅行照片👨‍👩‍👧👍🏽.png").tail, "👨‍👩‍👧👍🏽.png");
});
