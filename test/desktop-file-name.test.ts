import assert from "node:assert/strict";
import { test } from "node:test";
import { nameProblem, splitName } from "../packages/desktop/src/common/file-name.ts";

test("后缀另外放，文件夹整个都是名称", () => {
  assert.deepEqual(splitName("会议记录.md"), { stem: "会议记录", extension: ".md" });
  assert.deepEqual(splitName("备份.tar.gz"), { stem: "备份.tar", extension: ".gz" });
  assert.deepEqual(splitName("2025.旧资料", true), { stem: "2025.旧资料", extension: "" });
});

test("点开头、点结尾、没有点的，都没有后缀", () => {
  for (const name of [".gitignore", "说明", "未完待续.", ""])
    assert.deepEqual(splitName(name), { stem: name, extension: "" });
});

test("名称里的点不当成后缀，数字和字母混着的后缀认得出来", () => {
  for (const name of ["第 1.5 节的内容", "发布说明 2.0", "版本 3.12", "合同.最终稿"])
    assert.deepEqual(splitName(name), { stem: name, extension: "" });
  assert.deepEqual(splitName("备份.7z"), { stem: "备份", extension: ".7z" });
  assert.deepEqual(splitName("录音 2.MP3"), { stem: "录音 2", extension: ".MP3" });
});

test("不是文件的：里面的点也是名称，除了空的都能用", () => {
  for (const name of ["学习 Node.js", "example.com"])
    assert.deepEqual(splitName(name, true), { stem: name, extension: "" });
  for (const platform of ["mac", "windows"] as const) {
    for (const name of ["10:30 的会", "是什么?", "A/B 测试", "..", "con", "说明."])
      assert.equal(nameProblem(name, platform, true), undefined, name);
    assert.equal(nameProblem("  ", platform, true), "名称不能是空的");
  }
});

test("空的、只有点的不能用", () => {
  for (const platform of ["mac", "windows"] as const) {
    assert.ok(nameProblem("  ", platform));
    assert.ok(nameProblem("..", platform));
    assert.equal(nameProblem("会议记录 2.md", platform), undefined);
    assert.equal(nameProblem(".gitignore", platform), undefined);
  }
});

test("macOS 只不许 / 和 :，Windows 管得多一些", () => {
  assert.equal(nameProblem("10:30 的会", "mac"), "名称里不能有 / 和 :");
  assert.equal(nameProblem("是什么?", "mac"), undefined);
  for (const name of ["是什么?", "a|b", 'a"b', "a\tb"])
    assert.ok(nameProblem(name, "windows"), name);
  assert.ok(nameProblem("con", "windows"));
  assert.ok(nameProblem("COM1.txt", "windows"));
  assert.equal(nameProblem("contact.txt", "windows"), undefined);
  assert.equal(nameProblem("说明.", "windows"), "名称不能以点或空格结尾");
  assert.equal(nameProblem("说明.", "mac"), undefined);
});
