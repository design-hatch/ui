import assert from "node:assert/strict";
import { test } from "node:test";
import { mayAccept } from "../packages/base-web/src/media/file-check.ts";
import {
  checkFiles,
  describeRules,
  explainRejected,
  formatNames,
} from "../packages/desktop/src/parts/file-rules.ts";

const MB = 1024 * 1024;
/** 只有名字、类型和大小，不真的占内存 */
function fake(name: string, type = "", size = 1): File {
  const file = new File([], name, { type });
  Object.defineProperty(file, "size", { value: size });
  return file;
}
const RULES = { accept: ".pdf,.png,.jpg", maxMB: 50 };
const reasons = (files: File[], rules: Parameters<typeof checkFiles>[1] = RULES) =>
  checkFiles(files, rules).rejected.map(({ reason }) => reason);
/** 松手前不拦，松手后也收下 */
const kept = (accept: string, name: string, type = "") =>
  mayAccept([type], accept) && reasons([fake(name, type)], { accept }).length === 0;

test("限制写成一句话，和设计稿一致", () => {
  assert.equal(describeRules(RULES), "支持 PDF、PNG、JPG，单个不超过 50 MB");
  assert.equal(describeRules({}), "");
  assert.deepEqual(formatNames("image/*, .PDF, application/pdf, image/jpeg"), [
    "图片",
    "PDF",
    "JPG",
  ]);
});

test("松手前只有确定不行才提示", () => {
  assert.equal(mayAccept(["image/png"], RULES.accept), true);
  assert.equal(mayAccept(["video/mp4"], RULES.accept), false);
  assert.equal(mayAccept(["video/mp4", "application/zip"], RULES.accept), false);
  // 有一个能放就能放
  assert.equal(mayAccept(["video/mp4", "application/pdf"], RULES.accept), true);
  // 拿不到类型、系统不认识的，不误报
  assert.equal(mayAccept([], RULES.accept), true);
  assert.equal(mayAccept([""], RULES.accept), true);
  assert.equal(mayAccept(["text/plain"], ".md"), true);
  assert.equal(mayAccept(["video/mp4"]), true);
  assert.equal(mayAccept(["image/webp"], "image/*"), true);
  assert.equal(mayAccept(["application/pdf"], "image/*"), false);
});

test("名称、类型、大小、个数和文件夹", () => {
  assert.deepEqual(reasons([fake("报告.PDF")]), []);
  assert.deepEqual(reasons([fake("演示.mp4", "video/mp4")]), ["type"]);
  assert.deepEqual(reasons([fake("扫描.pdf", "", 51 * MB)]), ["size"]);
  assert.deepEqual(reasons([fake("扫描.pdf", "", 50 * MB)]), []);
  assert.deepEqual(reasons([fake("素材")], { folders: new Set(["素材"]) }), ["folder"]);
  assert.deepEqual(reasons([fake("a.pdf"), fake("b.pdf")], { multiple: false }), ["count"]);
  assert.deepEqual(reasons([fake("照片.heic", "image/heic")], { accept: "image/*" }), []);
  // 没有类型时按后缀认
  assert.deepEqual(reasons([fake("图.png")], { accept: "image/*" }), []);
});

test("没有收下的说清楚是哪个、为什么", () => {
  const explain = (files: File[]) =>
    explainRejected(checkFiles(files, RULES).rejected, files.length);
  const video = fake("演示.mp4", "video/mp4");
  const big = fake("扫描.pdf", "", 51 * MB);
  const good = fake("报告.pdf");
  assert.equal(explain([good]), undefined);
  assert.deepEqual(explain([video]), { title: "不支持这种文件", reason: "只支持 PDF、PNG、JPG" });
  assert.deepEqual(explain([big]), { title: "文件太大", reason: "单个不能超过 50 MB" });
  assert.deepEqual(explain([good, video]), {
    title: "“演示.mp4”没有加上",
    reason: "只支持 PDF、PNG、JPG",
  });
  assert.deepEqual(explain([good, video, big]), {
    title: "2 个文件没有加上",
    reason: "只支持 PDF、PNG、JPG；单个不能超过 50 MB",
  });
});

test("格式的名字是中文时，前面不空格", () => {
  assert.equal(describeRules({ accept: "image/*" }), "支持图片");
  assert.equal(describeRules({ accept: ".pdf,image/*" }), "支持 PDF、图片");
});

test("同一种文件的几种后缀都收", () => {
  assert.ok(kept(".pdf,.jpg", "照片.jpeg", "image/jpeg"));
  assert.ok(kept(".jpeg", "照片.JPG", "image/jpeg"));
  assert.ok(kept(".html", "页面.htm", "text/html"));
  assert.ok(kept(".md", "说明.markdown", "text/markdown"));
  // 后缀认不出时按类型算
  assert.ok(kept(".txt", "日志.log", "text/plain"));
});

test("系统报的类型不一样、报不出来的也收", () => {
  const excel = "application/vnd.ms-excel";
  for (const accept of [".csv", "text/csv", "text/*"])
    assert.ok(kept(accept, "名单.csv", excel), accept);
  for (const accept of [".zip", "application/zip"])
    assert.ok(kept(accept, "备份.zip", "application/x-zip-compressed"), accept);
  assert.ok(kept(".md", "说明.md", "text/plain"));
  assert.ok(kept("image/*", "截图.heic"));
  // 真的 Excel 表格不当成 csv
  assert.deepEqual(reasons([fake("名单.xls", excel)], { accept: ".csv,text/csv" }), ["type"]);
  assert.equal(mayAccept([excel], RULES.accept), false);
});

test("类型的名字写成常见的后缀", () => {
  assert.deepEqual(formatNames("text/plain,text/html,image/tiff"), ["TXT", "HTML", "TIFF"]);
});
