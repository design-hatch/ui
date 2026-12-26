import assert from "node:assert/strict";
import { test } from "node:test";
import {
  checkRows,
  countRows,
  type ImportRow,
  readRows,
  rowsError,
} from "../apps/showcase-admin/src/layouts/import-check.ts";
import { parseCsv, toCsv } from "../apps/showcase-admin/src/layouts/csv.ts";

const SCOPE = {
  departments: ["产品部", "运营部"],
  roles: ["编辑者", "查看者"],
  existing: ["zhangsan@example.com"],
};
const row = (line: number, patch: Partial<ImportRow> = {}): ImportRow => ({
  line,
  name: "陈一",
  email: `person${line}@example.com`,
  department: "产品部",
  role: "编辑者",
  ...patch,
});
const reasonOf = (patch: Partial<ImportRow>) =>
  checkRows([row(2, patch)], SCOPE, "skip")[0]?.reason;

test("一行里哪里不对就写哪里", () => {
  assert.equal(reasonOf({}), undefined);
  assert.equal(reasonOf({ name: " " }), "姓名为空");
  assert.equal(reasonOf({ email: "" }), "邮箱为空");
  assert.equal(reasonOf({ email: "liuer@example" }), "邮箱格式不对");
  assert.equal(reasonOf({ department: "" }), "部门为空");
  assert.equal(reasonOf({ department: "新媒体部" }), "没有“新媒体部”这个部门");
  assert.equal(reasonOf({ role: "" }), "角色为空");
  assert.equal(reasonOf({ role: "采购员" }), "没有“采购员”这个角色");
});

test("前后的空格不算错", () => {
  assert.equal(reasonOf({ department: " 产品部 ", email: " a@example.com " }), undefined);
});

test("已经是成员的，按选好的跳过或覆盖，不分大小写", () => {
  const rows = [row(2, { email: "ZhangSan@example.com" }), row(3)];
  assert.deepEqual(
    checkRows(rows, SCOPE, "skip").map(({ result }) => result),
    ["skip", "add"],
  );
  assert.deepEqual(
    checkRows(rows, SCOPE, "replace").map(({ result }) => result),
    ["replace", "add"],
  );
});

test("文件里自己重复的，第一行算数，后面的写出和第几行重复", () => {
  const rows = [row(2, { email: "a@example.com" }), row(3, { email: "A@example.com" })];
  const [first, second] = checkRows(rows, SCOPE, "replace");
  assert.equal(first?.result, "add");
  assert.equal(second?.reason, "邮箱和第 2 行重复");
});

test("会导入的不含有问题的和跳过的，覆盖的要算", () => {
  const rows = [
    row(2),
    row(3, { name: "" }),
    row(4, { email: "zhangsan@example.com" }),
    row(5, { role: "采购员" }),
  ];
  assert.deepEqual(countRows(checkRows(rows, SCOPE, "skip")), {
    imported: 1,
    skipped: 1,
    wrong: 2,
  });
  assert.deepEqual(countRows(checkRows(rows, SCOPE, "replace")), {
    imported: 2,
    skipped: 0,
    wrong: 2,
  });
});

test("行数：一行都没有、超过 5,000 行都不行", () => {
  assert.equal(rowsError(1), undefined);
  assert.equal(rowsError(5000), undefined);
  assert.match(rowsError(0) ?? "", /没有成员/);
  assert.match(rowsError(5001) ?? "", /5,001 行/);
});

test("按表头读，列能换位置、能多，空行跳过但行号照文件算", () => {
  const read = readRows(
    "原因,邮箱,姓名,角色,部门\n不对,a@example.com,陈一,编辑者,产品部\n\n,b@example.com,刘二,查看者,运营部",
  );
  assert.deepEqual(read, {
    rows: [
      row(2, { email: "a@example.com" }),
      row(4, { name: "刘二", email: "b@example.com", department: "运营部", role: "查看者" }),
    ],
  });
});

test("缺了列就说缺哪几列", () => {
  assert.deepEqual(readRows("姓名,邮箱\n"), {
    error: "表头缺少“部门、角色”，请对照模板修改",
  });
  assert.ok("error" in readRows(""));
});

test("防公式加的单引号，读回来没有了", () => {
  const text = toCsv([
    ["姓名", "邮箱", "部门", "角色"],
    ["=陈一", "a@example.com", "产品部", "编辑者"],
  ]);
  assert.equal(parseCsv(text)[1]?.[0], "=陈一");
  const read = readRows(text);
  assert.ok("rows" in read && read.rows[0]?.name === "=陈一");
});
