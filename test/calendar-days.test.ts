import assert from "node:assert/strict";
import { test } from "node:test";
import { loadBase } from "./base-native-source.ts";

const { dayState, isSelectable, nextRange } = await loadBase("calendar-days");

const day = (date: number, month = 11) => new Date(2026, month, date);
const month = day(1);

test("范围外和单独禁用的日子不能选", () => {
  const limits = { min: day(10), max: day(20), isDisabled: (d: Date) => d.getDate() === 13 };
  assert.equal(isSelectable(day(9), limits), false);
  assert.equal(isSelectable(day(10), limits), true);
  assert.equal(isSelectable(day(20), limits), true);
  assert.equal(isSelectable(day(21), limits), false);
  assert.equal(isSelectable(day(13), limits), false);
});

test("选中的和范围里的盖过禁用，别的月份单独一种", () => {
  const isDisabled = (d: Date) => d.getDate() === 13;
  const range = { start: day(11), end: day(15), month, isDisabled };
  assert.equal(dayState(day(11), range), "range-start");
  assert.equal(dayState(day(13), range), "in-range");
  assert.equal(dayState(day(15), range), "range-end");
  assert.equal(dayState(day(16), range), "default");
  assert.equal(dayState(day(1, 0), range), "outside");
  assert.equal(dayState(day(13, 9), range), "disabled");
  // 只选了开始、开始和结束是同一天，都算选中一天
  assert.equal(dayState(day(11), { start: day(11), month }), "selected");
  assert.equal(dayState(day(11), { start: day(11), end: day(11), month }), "selected");
});

test("先点开始再点结束，第三次或者点在开始以前重新开始", () => {
  assert.deepEqual(nextRange(undefined, day(5)), { start: day(5) });
  assert.deepEqual(nextRange({ start: day(5) }, day(8)), { start: day(5), end: day(8) });
  assert.deepEqual(nextRange({ start: day(5) }, day(5)), { start: day(5), end: day(5) });
  assert.deepEqual(nextRange({ start: day(5) }, day(3)), { start: day(3) });
  assert.deepEqual(nextRange({ start: day(5), end: day(8) }, day(9)), { start: day(9) });
});
