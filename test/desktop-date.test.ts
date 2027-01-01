import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import {
  addDays,
  addMonths,
  dateOf,
  dayOf,
  daysIn,
  endOfMonth,
  monthTitle,
  overlaps,
  parseDateText,
  rangePresets,
  within,
} from "../packages/desktop/src/common/date.ts";

const zone = process.env.TZ;
afterEach(() => {
  if (zone === undefined) delete process.env.TZ;
  else process.env.TZ = zone;
});

/** 在几个时区里各跑一遍：没有夏令时的、三月和十一月换的、从零点开始换的 */
function everywhere(run: () => void) {
  for (const name of ["Asia/Shanghai", "America/New_York", "America/Sao_Paulo", "UTC"]) {
    process.env.TZ = name;
    run();
  }
}

test("选的是哪一天就是哪一天，换到哪个时区都不变", () => {
  everywhere(() => {
    // 圣保罗 2018-11-04 零点拨到一点，那天没有零点
    for (const day of ["2018-11-04", "2026-03-08", "2026-11-01", "2026-12-26", "2028-02-29"])
      assert.equal(dayOf(dateOf(day)), day);
  });
});

test("加减天数、月份能跨月、跨年，换夏令时那天也不多不少", () => {
  everywhere(() => {
    assert.equal(addDays("2026-12-31", 1), "2027-01-01");
    assert.equal(addDays("2028-03-01", -1), "2028-02-29");
    let day = "2026-02-25";
    for (let n = 0; n < 40; n += 1) day = addDays(day, 1);
    assert.equal(day, "2026-04-06");
    assert.equal(daysIn({ from: "2026-02-25", to: "2026-04-06" }), 41);
  });
  assert.equal(addMonths("2026-12", 1), "2027-01");
  assert.equal(addMonths("2026-05", -17), "2024-12");
  assert.equal(endOfMonth("2028-02"), "2028-02-29");
  assert.equal(monthTitle("2026-02"), "2026年2月");
});

test("几种写法都认成同一天，全角的也认", () => {
  for (const text of [
    "2026-12-26",
    "2026/12/26",
    "2026.12.26",
    "20261226",
    "2026年12月26日",
    " 2026 - 12 - 26 ",
    "２０２６－１２－２６",
  ])
    assert.equal(parseDateText("date", text), "2026-12-26", text);
  for (const text of ["2026-12-26 14:30", "2026/12/26 1430", "202612261430", "2026-12-26T14:30"])
    assert.equal(parseDateText("datetime", text), "2026-12-26 14:30", text);
  assert.equal(parseDateText("time", "9:05"), "09:05");
  assert.equal(parseDateText("time", "14：30"), "14:30");
});

test("没有这一天、写到一半的都不认，不猜成别的日子", () => {
  for (const text of [
    "",
    "2026-02-30",
    "2026-13-01",
    "2027-02-29",
    "2026-12",
    "26-12-26",
    "202612",
    "2026-12-26 14:30",
    "明天",
  ])
    assert.equal(parseDateText("date", text), null, text);
  for (const text of ["2026-12-26", "2026-12-26 24:00", "2026-02-30 10:00", "14:30"])
    assert.equal(parseDateText("datetime", text), null, text);
  for (const text of ["", "24:00", "14:60", "14"])
    assert.equal(parseDateText("time", text), null, text);
});

test("常用范围：最近几天算到今天，本月是整个月", () => {
  assert.deepEqual(
    rangePresets("2026-12-23").map(({ label, range }) => `${label} ${range.from} ${range.to}`),
    [
      "今天 2026-12-23 2026-12-23",
      "最近 7 天 2026-12-17 2026-12-23",
      "最近 30 天 2026-11-24 2026-12-23",
      "本月 2026-12-01 2026-12-31",
    ],
  );
});

test("能选的范围两头都算在里面", () => {
  const limits = { min: "2026-12-24 09:30", max: "2026-12-28 18:00" };
  assert.equal(within("2026-12-24 09:30", limits), true);
  assert.equal(within("2026-12-24 09:29", limits), false);
  assert.equal(overlaps("2026-12-24 00:00", "2026-12-24 23:59", limits), true);
  assert.equal(overlaps("2026-12-29 00:00", "2026-12-29 23:59", limits), false);
  assert.equal(within("2026-12-24", {}), true);
});
