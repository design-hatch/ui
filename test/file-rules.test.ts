import assert from "node:assert/strict";
import { test } from "node:test";
import {
  checkFiles,
  describeRules,
  explainRejected,
  formatSent,
  formatSize,
} from "../packages/admin/src/parts/file-rules.ts";

const MB = 1024 * 1024;
/** 只有名字、类型和大小，不真的占内存 */
function fake(name: string, type = "", size = 1): File {
  const file = new File([], name, { type });
  Object.defineProperty(file, "size", { value: size });
  return file;
}
const reasons = (files: File[], rules: Parameters<typeof checkFiles>[1]) =>
  checkFiles(files, rules).rejected.map(({ reason }) => reason);

test("按后缀、类型和一类类型认格式，不分大小写", () => {
  assert.deepEqual(reasons([fake("表.XLSX"), fake("表.csv")], { accept: ".xlsx, .csv" }), []);
  assert.deepEqual(reasons([fake("a.pdf", "application/pdf")], { accept: ".xlsx" }), ["type"]);
  assert.deepEqual(reasons([fake("a.png", "image/png")], { accept: "image/*" }), []);
  assert.deepEqual(reasons([fake("a.png", "image/png")], { accept: "image/jpeg" }), ["type"]);
  assert.deepEqual(reasons([fake("a.anything")], {}), []);
  assert.deepEqual(reasons([fake("a.anything")], { accept: "*/*" }), []);
});

test("大小正好等于上限的能收，多一点就不收", () => {
  assert.deepEqual(reasons([fake("a", "", 5 * MB)], { maxMB: 5 }), []);
  assert.deepEqual(reasons([fake("a", "", 5 * MB + 1)], { maxMB: 5 }), ["size"]);
});

test("超出个数的不收，格式不对的不占名额", () => {
  const files = [fake("1.txt"), fake("a.csv"), fake("b.csv"), fake("c.csv")];
  const { accepted, rejected } = checkFiles(files, { accept: ".csv", room: 2, full: "最多 2 个" });
  assert.deepEqual(
    accepted.map(({ name }) => name),
    ["a.csv", "b.csv"],
  );
  assert.deepEqual(
    rejected.map(({ reason, message }) => [reason, message]),
    [
      ["type", "只支持 csv，请换一个文件"],
      ["count", "最多 2 个"],
    ],
  );
  assert.deepEqual(reasons([fake("a.csv")], { room: 0 }), ["count"]);
});

test("文件夹不收", () => {
  assert.deepEqual(reasons([fake("资料")], { folders: new Set(["资料"]) }), ["folder"]);
});

test("只选一个时直接说原因，选了几个时说清是哪个", () => {
  const files = [fake("a.pdf"), fake("b.csv"), fake("c.pdf")];
  const { rejected } = checkFiles(files, { accept: ".csv" });
  assert.equal(explainRejected([], 3), undefined);
  assert.equal(explainRejected(rejected.slice(0, 1), 1), "只支持 csv，请换一个文件");
  assert.match(explainRejected(rejected.slice(0, 1), 2)!, /^“a\.pdf”没有加上：/);
  // 原因一样的只说一遍
  assert.equal(explainRejected(rejected, 3), "2 个没有加上：只支持 csv，请换一个文件");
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
