import assert from "node:assert/strict";
import { test } from "node:test";
import {
  columnWidths,
  dragColumns,
  fitColumn,
  holdColumns,
  stretchOf,
} from "../packages/desktop/src/parts/table-columns.ts";

// 照设计稿的表格：名称撑满，负责人、大小是次要的
const COLUMNS = [
  { key: "name" },
  { key: "state", width: 112 },
  { key: "owner", width: 128, minor: true },
  { key: "time", width: 144 },
  { key: "size", width: 96, minor: true },
];
const sum = (widths: { width: number }[]) => widths.reduce((all, { width }) => all + width, 0);
const keys = (widths: { key: string }[]) => widths.map(({ key }) => key).join(" ");

test("放得下时多出来的都给名称", () => {
  const widths = columnWidths(COLUMNS, 756);
  assert.equal(keys(widths), "name state owner time size");
  assert.deepEqual(widths[0], { key: "name", width: 276 });
  assert.equal(sum(widths), 756);
});

test("变窄时从后往前藏次要的列", () => {
  assert.equal(keys(columnWidths(COLUMNS, 639)), "name state owner time");
  // 720 宽的窗口：留名称、状态、修改时间，和设计稿一样
  const least = columnWidths(COLUMNS, 500);
  assert.equal(keys(least), "name state time");
  assert.equal(least[0]?.width, 244);
});

test("没有能藏的了就一起收窄，再不够从后往前藏，名称留够", () => {
  const narrow = columnWidths(COLUMNS, 350);
  assert.equal(keys(narrow), "name state time");
  assert.equal(narrow[0]?.width, 161);
  assert.equal(sum(narrow), 350);
  const tiny = columnWidths(COLUMNS, 240);
  assert.equal(keys(tiny), "name state");
  assert.deepEqual(tiny, [
    { key: "name", width: 160 },
    { key: "state", width: 80 },
  ]);
  // 只剩名称了才变短，再窄也不会变成负数
  assert.deepEqual(columnWidths(COLUMNS, 120), [{ key: "name", width: 120 }]);
  assert.deepEqual(columnWidths(COLUMNS, 0), [{ key: "name", width: 64 }]);
});

test("一列都没标次要的，变窄时名称也一直够宽，不会有列画到外面", () => {
  const many = [{ key: "name" }, ..."abcdefg".split("").map((key) => ({ key, width: 112 }))];
  for (let space = 160; space < 1000; space += 7) {
    const widths = columnWidths(many, space);
    assert.equal(sum(widths), space);
    assert.ok((widths[0]?.width ?? 0) >= 160, `${space} 宽时名称 ${widths[0]?.width}`);
  }
});

test("拖出来的宽度不对时用原来的，太窄的按最窄算", () => {
  const widths = columnWidths(COLUMNS, 800, { state: NaN, owner: -5, time: 10, gone: 300 });
  assert.equal(widths[1]?.width, 112);
  assert.equal(widths[2]?.width, 128);
  assert.equal(widths[3]?.width, 64);
  assert.equal(sum(widths), 800);
});

test("拖动两列中间的边，只有这两列变", () => {
  const now = columnWidths(COLUMNS, 756);
  assert.deepEqual(dragColumns(COLUMNS, now, "state", 20), { state: 132, owner: 108 });
  // 到最窄就停
  assert.deepEqual(dragColumns(COLUMNS, now, "state", 500), { state: 176, owner: 64 });
  // 名称不记宽度，只记它右边的那一列
  assert.deepEqual(dragColumns(COLUMNS, now, "name", -30), { state: 142 });
  assert.deepEqual(dragColumns(COLUMNS, now, "name", -999), { state: 228 });
  // 最后一列右边没有边
  assert.deepEqual(dragColumns(COLUMNS, now, "size", 10), {});
  const after = columnWidths(COLUMNS, 756, dragColumns(COLUMNS, now, "name", -30));
  assert.equal(after[0]?.width, 246);
});

test("已经一起收窄时先定住看到的宽度，拖的那条边才跟着光标走", () => {
  const now = columnWidths(COLUMNS, 380);
  assert.ok((now[1]?.width ?? 0) < 112);
  const widths = {
    ...holdColumns(COLUMNS, now, {}),
    ...dragColumns(COLUMNS, now, "name", 10),
  };
  const after = columnWidths(COLUMNS, 380, widths);
  assert.equal(after[0]?.width, (now[0]?.width ?? 0) + 10);
  assert.equal(after[1]?.width, (now[1]?.width ?? 0) - 10);
  assert.equal(after[2]?.width, now[2]?.width);
  // 放得下时不多记，以后改了默认宽度还能跟着变
  assert.deepEqual(holdColumns(COLUMNS, columnWidths(COLUMNS, 756), {}), {});
  const dragged = { state: 130 };
  assert.deepEqual(holdColumns(COLUMNS, columnWidths(COLUMNS, 756, dragged), dragged), dragged);
});

test("按内容调宽，最宽到名称剩最窄，哪一列都不会被挤走", () => {
  for (const key of ["state", "owner", "time", "size"]) {
    const now = columnWidths(COLUMNS, 756);
    const after = columnWidths(COLUMNS, 756, { [key]: fitColumn(COLUMNS, now, key, 520) });
    assert.equal(keys(after), "name state owner time size");
    assert.equal(after[0]?.width, 160);
  }
  const now = columnWidths(COLUMNS, 756);
  assert.equal(fitColumn(COLUMNS, now, "state", 90), 90);
  // 名称自己写了最窄多少的，照它的
  const wide = COLUMNS.map((column) =>
    column.key === "name" ? { ...column, minWidth: 200 } : column,
  );
  assert.equal(fitColumn(wide, columnWidths(wide, 756), "state", 520), 112 + 76);
});

test("没有列、都写了宽度时不出错", () => {
  assert.deepEqual(columnWidths([], 500), []);
  assert.equal(stretchOf([]), undefined);
  assert.deepEqual(columnWidths([{ key: "a", width: 100 }], 500), [{ key: "a", width: 500 }]);
});
