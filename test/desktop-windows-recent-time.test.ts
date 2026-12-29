import assert from "node:assert/strict";
import { test } from "node:test";
import { fullTime, recentTime } from "../apps/showcase-desktop/src/layouts/recent-time.ts";

const NOW = "2026-12-23 14:30";

test("今天的写几点，昨天的写昨天，再早的写日期", () => {
  assert.equal(recentTime("2026-12-23 09:12", NOW), "09:12");
  assert.equal(recentTime("2026-12-22 23:59", NOW), "昨天");
  assert.equal(recentTime("2026-12-21 11:40", NOW), "12-21");
  assert.equal(recentTime("2025-12-23 11:40", NOW), "2025-12-23");
});

test("跨年的昨天也是昨天", () => {
  assert.equal(recentTime("2025-12-31 08:00", "2026-01-01 00:10"), "昨天");
  assert.equal(fullTime("2025-12-31 08:00", "2026-01-01 00:10"), "昨天 08:00");
});

test("写全的带上几点", () => {
  assert.equal(fullTime("2026-12-23 14:26", NOW), "今天 14:26");
  assert.equal(fullTime("2026-12-21 11:40", NOW), "12-21 11:40");
});
