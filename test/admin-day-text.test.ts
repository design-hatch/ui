import assert from "node:assert/strict";
import { test } from "node:test";
import { dayText, greeting } from "../apps/showcase-admin/src/layouts/day-text.ts";

const NOW = "2026-12-23 14:30";

test("问候语跟着时间走", () => {
  const at = (time: string) => greeting(`2026-12-23 ${time}`);
  assert.deepEqual(
    ["04:59", "05:00", "10:59", "11:00", "12:59", "13:00", "17:59", "18:00", "23:59"].map(at),
    ["夜深了", "早上好", "早上好", "中午好", "中午好", "下午好", "下午好", "晚上好", "晚上好"],
  );
});

test("前后一天写昨天、今天、明天，按日期算，不按差几个小时", () => {
  assert.equal(dayText("2026-12-23 18:00", NOW), "今天 18:00");
  assert.equal(dayText("2026-12-24 00:10", NOW), "明天 00:10");
  assert.equal(dayText("2026-12-22 23:50", NOW), "昨天 23:50");
});

test("再远的写月和日，换了一年要带上年", () => {
  assert.equal(dayText("2026-12-26 18:00", NOW), "12-26 18:00");
  assert.equal(dayText("2026-12-21 09:00", NOW), "12-21 09:00");
  assert.equal(dayText("2027-01-04 09:00", NOW), "2027-01-04 09:00");
  // 跨年的前后一天还是写近的说法
  assert.equal(dayText("2027-01-01 09:00", "2026-12-31 20:00"), "明天 09:00");
});
