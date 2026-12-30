import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import {
  addDays,
  dayNumber,
  formatDay,
  formatMonth,
  snapMinutes,
  startOfMonth,
  weeksOf,
} from "../packages/mobile-soft/src/common/date.ts";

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
const text = (date: Date) => [date.getFullYear(), date.getMonth() + 1, date.getDate()].join("-");

test("加减天数能跨月、跨年", () => {
  everywhere(() => {
    assert.equal(text(addDays(new Date(2026, 11, 31, 23, 50), 1)), "2027-1-1");
    assert.equal(text(addDays(new Date(2028, 2, 1), -1)), "2028-2-29");
    assert.equal(text(addDays(new Date(2026, 11, 26, 8, 30), 0)), "2026-12-26");
  });
});

test("一天一天往后加，编号每次大 1，换夏令时那天也一样", () => {
  everywhere(() => {
    // 圣保罗 2018-11-04 零点拨到一点，那天没有零点；纽约 2026-03-08 只有 23 小时
    for (const start of [new Date(2018, 9, 28), new Date(2026, 1, 25), new Date(2026, 9, 20)]) {
      for (let n = 0; n < 40; n += 1) {
        assert.equal(dayNumber(addDays(start, n)) - dayNumber(start), n);
      }
    }
  });
});

test("换月从 31 日算也不会跳过短的月份", () => {
  everywhere(() => {
    assert.equal(text(startOfMonth(new Date(2027, 0, 31), 1)), "2027-2-1");
    assert.equal(text(startOfMonth(new Date(2026, 11, 31), 1)), "2027-1-1");
    assert.equal(text(startOfMonth(new Date(2027, 0, 1), -1)), "2026-12-1");
  });
});

test("一个月的日子从周一排起，头尾补满", () => {
  everywhere(() => {
    const range = (year: number, month: number) => {
      const weeks = weeksOf(new Date(year, month - 1, 15));
      for (const week of weeks) {
        assert.equal(week.length, 7);
        assert.equal(week[0]?.getDay(), 1);
      }
      const days = weeks.flat();
      return [weeks.length, text(days[0]!), text(days.at(-1)!)];
    };
    assert.deepEqual(range(2026, 12), [5, "2026-11-30", "2027-1-3"]);
    // 正好 4 周和要 6 周的月份
    assert.deepEqual(range(2027, 2), [4, "2027-2-1", "2027-2-28"]);
    assert.deepEqual(range(2026, 8), [6, "2026-7-27", "2026-9-6"]);
    assert.deepEqual(range(2018, 11), [5, "2018-10-29", "2018-12-2"]);
  });
});

test("分钟落到整格，往后靠时能进到下一天", () => {
  const late = new Date(2026, 11, 31, 23, 58, 40);
  assert.deepEqual(snapMinutes(late, 5), new Date(2026, 11, 31, 23, 55));
  assert.deepEqual(snapMinutes(late, 5, true), new Date(2027, 0, 1, 0, 0));
  assert.deepEqual(snapMinutes(new Date(2026, 0, 1, 8, 30), 5, true), new Date(2026, 0, 1, 8, 30));
});

test("写成文字", () => {
  const today = new Date(2026, 11, 23);
  assert.equal(formatDay(new Date(2026, 11, 24), today), "12月24日 周四");
  assert.equal(formatDay(new Date(2026, 11, 27), today), "12月27日 周日");
  assert.equal(formatDay(new Date(2027, 0, 2), today), "2027年1月2日 周六");
  assert.equal(formatDay(new Date(2025, 11, 31), today), "2025年12月31日 周三");
  assert.equal(formatMonth(new Date(2027, 0, 1)), "2027年1月");
});
