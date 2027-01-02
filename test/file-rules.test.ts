import assert from "node:assert/strict";
import { test } from "node:test";
import {
  describeRules,
  explainRejected,
  formatSent,
  formatSize,
  rejectMessage,
} from "../packages/admin/src/parts/file-rules.ts";

const MB = 1024 * 1024;

test("没收下的写清怎么改，只收图片时按张说", () => {
  const csv = { accept: ".csv", maxMB: 5 };
  assert.equal(rejectMessage("type", csv), "只支持 csv，请换一个文件");
  assert.equal(rejectMessage("size", csv), "文件超过 5 MB，压缩后再试");
  assert.equal(rejectMessage("folder", csv), "不能上传文件夹，请先压缩成一个文件");
  assert.equal(rejectMessage("count", csv), "已经放满，不能再加文件");
  assert.equal(rejectMessage("count", { full: "最多 9 张" }), "最多 9 张");
  assert.equal(
    rejectMessage("type", { accept: "image/jpeg,image/png,.gif", noun: "图片" }),
    "只支持 JPG、PNG 和 gif，请换一张图片",
  );
});

test("只选一个时直接说原因，选了几个时说清是哪个", () => {
  const message = "只支持 csv，请换一个文件";
  const rejected = ["a.pdf", "c.pdf"].map((name) => ({
    file: new File([], name),
    reason: "type" as const,
    message,
  }));
  assert.equal(explainRejected([], 3), undefined);
  assert.equal(explainRejected(rejected.slice(0, 1), 1), message);
  assert.match(explainRejected(rejected.slice(0, 1), 2)!, /^“a\.pdf”没有加上：/);
  // 原因一样的只说一遍
  assert.equal(explainRejected(rejected, 3), `2 个没有加上：${message}`);
});

test("按类型写的格式也写成常见的名字", () => {
  const sheet = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
  assert.equal(describeRules({ accept: `${sheet},text/csv` }), "支持 XLSX、CSV");
});

test("限制和大小写成人看的话", () => {
  assert.equal(
    describeRules({ accept: "image/jpeg,image/png", maxMB: 5 }, "单张"),
    "支持 JPG、PNG，单张不超过 5 MB",
  );
  assert.equal(describeRules({ accept: ".xlsx,.csv", maxMB: 20 }), "支持 xlsx、csv，不超过 20 MB");
  assert.equal(describeRules({}), "");
  assert.equal(formatSize(2.4 * MB), "2.4 MB");
  assert.equal(formatSize(860 * 1024), "860 KB");
  assert.equal(formatSize(3), "1 KB");
  assert.equal(formatSize(0), "0 KB");
  assert.equal(formatSent(2.4 * MB, 58), "1.4 / 2.4 MB");
});
