import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import {
  addDays,
  addMonths,
  dateOf,
  dayOf,
  daysIn,
  endOfMonth,
  overlaps,
  parseDateText,
  rangePresets,
  within,
} from "../packages/admin/src/common/date.ts";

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

test("加减天数能跨月、跨年，换夏令时那天也不多不少", () => {
  everywhere(() => {
    assert.equal(addDays("2026-12-31", 1), "2027-01-01");
    assert.equal(addDays("2028-03-01", -1), "2028-02-29");
    let day = "2026-02-25";
    for (let n = 0; n < 40; n += 1) day = addDays(day, 1);
    assert.equal(day, "2026-04-06");
    assert.equal(daysIn({ from: "2026-02-25", to: "2026-04-06" }), 41);
  });
});

test("加减月份能跨年", () => {
  assert.equal(addMonths("2026-12", 1), "2027-01");
  assert.equal(addMonths("2026-01", -1), "2025-12");
  assert.equal(addMonths("2026-05", -17), "2024-12");
  assert.equal(endOfMonth("2028-02"), "2028-02-29");
  assert.equal(endOfMonth("2026-12"), "2026-12-31");
});

test("几种写法都认成同一天", () => {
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
  assert.equal(parseDateText("date", "2026/2/3"), "2026-02-03");
});

test("没有这一天、写到一半的都不认，不猜成别的日子", () => {
  for (const text of [
    "",
    "2026-02-30",
    "2026-13-01",
    "2026-00-10",
    "2027-02-29",
    "2026-12",
    "2026-12-",
    "26-12-26",
    "202612",
    "2026-12-26 14:30",
    "明天",
  ])
    assert.equal(parseDateText("date", text), null, text);
});

test("日期和时间、月份、时间", () => {
  for (const text of ["2026-12-26 14:30", "2026/12/26 1430", "202612261430", "2026-12-26T14:30"])
    assert.equal(parseDateText("datetime", text), "2026-12-26 14:30", text);
  assert.equal(parseDateText("datetime", "2026-12-26 9:05"), "2026-12-26 09:05");
  for (const text of ["2026-12-26", "2026-12-26 24:00", "2026-02-30 10:00", "14:30"])
    assert.equal(parseDateText("datetime", text), null, text);

  for (const text of ["2026-12", "2026/12", "202612", "2026年12月"])
    assert.equal(parseDateText("month", text), "2026-12", text);
  assert.equal(parseDateText("month", "2026-13"), null);

  assert.equal(parseDateText("time", "9:05"), "09:05");
  assert.equal(parseDateText("time", "1430"), "14:30");
  assert.equal(parseDateText("time", "14：30"), "14:30");
  for (const text of ["", "24:00", "14:60", "14"])
    assert.equal(parseDateText("time", text), null, text);
});

test("快捷项都算到今天，上月是完整的一个月", () => {
  const ranges = Object.fromEntries(
    rangePresets("2026-12-23").map(({ label, range }) => [label, `${range.from} ${range.to}`]),
  );
  assert.deepEqual(ranges, {
    今天: "2026-12-23 2026-12-23",
    "近 7 天": "2026-12-17 2026-12-23",
    "近 30 天": "2026-11-24 2026-12-23",
    本月: "2026-12-01 2026-12-23",
    上月: "2026-11-01 2026-11-30",
    本季度: "2026-10-01 2026-12-23",
  });
  assert.equal(rangePresets("2027-01-05")[4]?.range.to, "2026-12-31");
});

test("能选的范围两头都算在里面", () => {
  const limits = { min: "2026-12-24 09:30", max: "2026-12-28 18:00" };
  assert.equal(within("2026-12-24 09:30", limits), true);
  assert.equal(within("2026-12-24 09:29", limits), false);
  assert.equal(overlaps("2026-12-24 00:00", "2026-12-24 23:59", limits), true);
  assert.equal(overlaps("2026-12-29 00:00", "2026-12-29 23:59", limits), false);
  assert.equal(within("2026-12-24", {}), true);
});
