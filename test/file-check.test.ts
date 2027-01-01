import assert from "node:assert/strict";
import { test } from "node:test";
import {
  checkFiles,
  formatOf,
  matchesAccept,
  mayAccept,
} from "../packages/base-web/src/media/file-check.ts";

const MB = 1024 * 1024;
const fake = (name: string, type = "", size = 1) => ({ name, type, size });
const fits = (name: string, type: string, accept?: string) =>
  matchesAccept(fake(name, type), accept);

test("按后缀、类型和一类类型认格式，不分大小写", () => {
  assert.equal(fits("表.XLSX", "", ".xlsx, .csv"), true);
  assert.equal(fits("a.pdf", "application/pdf", ".xlsx"), false);
  assert.equal(fits("a.png", "image/png", "image/*"), true);
  assert.equal(fits("a.png", "image/png", "image/jpeg"), false);
  assert.equal(fits("a.anything", ""), true);
  assert.equal(fits("a.anything", "", "*/*"), true);
});

test("同一种格式的几个后缀、类型都认", () => {
  assert.equal(fits("a.jpeg", "", ".jpg"), true);
  assert.equal(fits("照片", "image/heic", ".heic"), true);
  assert.equal(fits("照片.heic", "", "image/*"), true);
  // Windows 上装了 Excel
  assert.equal(fits("a.csv", "application/vnd.ms-excel", "text/csv"), true);
  assert.equal(fits("a.csv", "application/vnd.ms-excel", ".csv"), true);
  assert.equal(formatOf(".jpeg")?.name, "JPG");
});

test("不认得的格式按后缀比", () => {
  assert.equal(fits("a.sketch", "", ".sketch"), true);
  assert.equal(fits("a.wasm", "", "application/wasm"), true);
  assert.equal(fits("a.fig", "", ".sketch"), false);
  // 不带点的当成没写
  assert.equal(fits("a.fig", "", "pdf"), true);
});

test("松手前确定一个都不行才拦", () => {
  assert.equal(mayAccept(["image/png"], ".pdf"), false);
  assert.equal(mayAccept(["image/png", "application/pdf"], ".pdf"), true);
  assert.equal(mayAccept(["image/jpeg"], ".jpeg"), true);
  assert.equal(mayAccept(["image/png"], "image/*"), true);
  assert.equal(mayAccept([], ".pdf"), true);
  assert.equal(mayAccept([""], ".pdf"), true);
  // 后缀换算不出类型，或者各个系统报的不一样
  assert.equal(mayAccept(["image/png"], ".pdf,.sketch"), true);
  assert.equal(mayAccept(["application/octet-stream"], ".zip"), true);
  assert.equal(mayAccept(["application/vnd.ms-excel"], "text/*"), true);
});

test("大小正好等于上限的能收，格式不对的不占名额", () => {
  const files = [
    fake("1.txt"),
    fake("a.csv", "", 5 * MB),
    fake("b.csv", "", 5 * MB + 1),
    fake("c.csv"),
    fake("d.csv"),
    fake("资料"),
  ];
  const { accepted, rejected } = checkFiles(files, {
    accept: ".csv",
    maxMB: 5,
    room: 2,
    folders: new Set(["资料"]),
  });
  assert.deepEqual(
    accepted.map(({ name }) => name),
    ["a.csv", "c.csv"],
  );
  assert.deepEqual(
    rejected.map(({ file, reason }) => [file.name, reason]),
    [
      ["1.txt", "type"],
      ["b.csv", "size"],
      ["d.csv", "count"],
      ["资料", "folder"],
    ],
  );
});
