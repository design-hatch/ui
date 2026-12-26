import assert from "node:assert/strict";
import { test } from "node:test";
import {
  barsOf,
  blocksOf,
  drawn,
  endedAt,
  inOrder,
  isOn,
  lastDay,
  minutesAt,
  minutesInto,
  movedTo,
  nextSlot,
  openAt,
  slotAt,
  type Span,
  startAt,
  timeAt,
  timeOn,
  timeText,
  toAllDay,
  toTimed,
  turn,
  viewTitle,
  weekdayName,
  weekOf,
  weeksOf,
} from "../apps/showcase-admin/src/layouts/schedule-time.ts";

const DAY = "2026-12-23";
const span = (from: string, to: string, day = DAY): Span => ({
  start: `${day} ${from}`,
  end: `${day} ${to}`,
});
const TRIP: Span = { start: "2026-12-15", end: "2026-12-17" };
/** 23 日晚上到 24 日凌晨 */
const NIGHT: Span = { start: "2026-12-23 22:00", end: "2026-12-24 02:00" };

test("一周从周一到周日，周日也算在前面那一周", () => {
  assert.deepEqual([weekOf(DAY)[0], weekOf(DAY)[6]], ["2026-12-21", "2026-12-27"]);
  assert.equal(weekOf("2026-12-27")[0], "2026-12-21");
  assert.equal(weekOf("2026-12-28")[0], "2026-12-28");
  assert.equal(weekdayName("2026-12-27"), "周日");
});

test("一个月要画几周：前后补满，不多画", () => {
  const ends = (month: string) => {
    const weeks = weeksOf(month);
    return [weeks.length, weeks[0]?.[0], weeks.at(-1)?.[6]];
  };
  assert.deepEqual(ends("2026-12"), [5, "2026-11-30", "2027-01-03"]);
  assert.deepEqual(ends("2027-02"), [4, "2027-02-01", "2027-02-28"]);
  assert.deepEqual(ends("2026-08"), [6, "2026-07-27", "2026-09-06"]);
});

test("往前往后一段，月底的那天不会跳过一个月", () => {
  assert.equal(turn("month", "2027-01-31", 1), "2027-02-28");
  assert.equal(turn("month", "2026-12-23", 1), "2027-01-23");
  assert.equal(turn("month", "2027-01-05", -1), "2026-12-05");
  assert.equal(turn("week", DAY, 1), "2026-12-30");
  assert.equal(turn("day", "2026-12-31", 1), "2027-01-01");
});

test("标题：同一个月、跨月、跨年", () => {
  assert.equal(viewTitle("month", DAY), "2026 年 12 月");
  assert.equal(viewTitle("week", DAY), "2026 年 12 月 21–27 日");
  assert.equal(viewTitle("week", "2026-12-01"), "2026 年 11 月 30 日 – 12 月 6 日");
  assert.equal(viewTitle("week", "2027-01-01"), "2026 年 12 月 28 日 – 2027 年 1 月 3 日");
  assert.equal(viewTitle("day", DAY), "2026 年 12 月 23 日 周三");
});

test("分钟换成时间，超过一天的算到后一天", () => {
  assert.equal(timeAt(DAY, 870), "2026-12-23 14:30");
  assert.equal(timeAt(DAY, 1440), "2026-12-24 00:00");
  assert.equal(timeAt("2027-01-01", -15), "2026-12-31 23:45");
});

test("占到哪几天：正好 0 点结束的不占后一天", () => {
  const late = { start: "2026-12-23 22:00", end: "2026-12-24 00:00" };
  assert.equal(lastDay(late), DAY);
  assert.equal(isOn(late, "2026-12-24"), false);
  assert.equal(isOn(NIGHT, "2026-12-24"), true);
  assert.deepEqual(
    ["2026-12-14", "2026-12-15", "2026-12-17", "2026-12-18"].map((day) => isOn(TRIP, day)),
    [false, true, true, false],
  );
});

test("月历里那一行前面写的时间", () => {
  const long = { start: "2026-12-22 18:00", end: "2026-12-25 09:00" };
  assert.equal(timeOn(span("14:00", "15:00"), DAY), "14:00");
  assert.equal(timeOn(TRIP, "2026-12-16"), "全天");
  assert.equal(timeOn(NIGHT, "2026-12-24"), "至 02:00");
  assert.deepEqual(
    [22, 23, 24, 25].map((date) => timeOn(long, `2026-12-${date}`)),
    ["18:00", "全天", "全天", "至 09:00"],
  );
});

test("详情里写的时间，跨天的带上日期", () => {
  assert.equal(timeText(span("14:00", "15:00")), "14:00–15:00");
  assert.equal(timeText(TRIP), "12 月 15 日 – 12 月 17 日，全天");
  assert.equal(timeText({ start: DAY, end: DAY }), "全天");
  assert.equal(timeText(NIGHT), "12 月 23 日 22:00 – 12 月 24 日 02:00");
});

test("一天里先排定了时间的，全天的在后面", () => {
  const trip = { ...TRIP, id: "出差" };
  const meeting = { ...span("10:00", "11:00", "2026-12-16"), id: "周会" };
  assert.deepEqual(
    inOrder([trip, meeting]).map(({ id }) => id),
    ["周会", "出差"],
  );
});

test("时间重叠的并排，首尾相接的不算重叠", () => {
  const layout = (...items: Span[]) =>
    blocksOf(items, DAY).map(({ column, columns }) => `${column + 1}/${columns}`);
  assert.deepEqual(layout(span("09:00", "10:00"), span("10:00", "11:00")), ["1/1", "1/1"]);
  assert.deepEqual(layout(span("09:00", "11:00"), span("10:00", "12:00")), ["1/2", "2/2"]);
  // 第三件接在第一件后面，还用第一份的位置
  assert.deepEqual(layout(span("09:00", "10:00"), span("09:30", "12:00"), span("10:00", "11:00")), [
    "1/2",
    "2/2",
    "1/2",
  ]);
  // 后面那一组不受前面影响
  assert.deepEqual(layout(span("09:00", "11:00"), span("09:00", "10:00"), span("14:00", "15:00")), [
    "1/2",
    "2/2",
    "1/1",
  ]);
});

test("跨天的在每一天各画一截，全天的不进时间格", () => {
  const part = (day: string) => blocksOf([NIGHT, TRIP], day).map(({ from, to }) => [from, to]);
  assert.deepEqual(part(DAY), [[1320, 1440]]);
  assert.deepEqual(part("2026-12-24"), [[0, 120]]);
  assert.deepEqual(part("2026-12-16"), []);
});

test("全天的排成横条：只画这一周里的部分，不重叠的在同一行", () => {
  const bars = barsOf(
    [
      { start: "2026-12-20", end: "2026-12-22" },
      { start: "2026-12-22", end: "2026-12-22" },
      { start: "2026-12-24", end: "2027-01-02" },
      span("10:00", "11:00"),
      TRIP,
    ],
    weekOf(DAY),
  );
  assert.deepEqual(
    bars.map(({ first, length, lane }) => [first, length, lane]),
    [
      [0, 2, 0],
      [1, 1, 1],
      [3, 4, 0],
    ],
  );
});

test("打开时从 8 点看起，看不到现在的时候才换地方", () => {
  assert.equal(openAt(870, 700), 480);
  assert.equal(openAt(60, 700), 0);
  // 晚上 11 点：停在最下面，正好看到 24 点
  assert.equal(openAt(1380, 700), 740);
  assert.equal(openAt(1200, 300), 1020);
});

test("在空着的地方拖和点", () => {
  assert.deepEqual(drawn(DAY, 603, 688), span("10:00", "11:30"));
  assert.deepEqual(drawn(DAY, 688, 603), span("10:00", "11:30"));
  assert.deepEqual(drawn(DAY, 600, 602), span("10:00", "10:15"));
  assert.deepEqual(drawn(DAY, 1439, 1440), {
    start: "2026-12-23 23:45",
    end: "2026-12-24 00:00",
  });
  assert.deepEqual(slotAt(DAY, 629), span("10:00", "11:00"));
  assert.deepEqual(slotAt(DAY, 631), span("10:30", "11:30"));
  assert.equal(slotAt(DAY, 1439).start, "2026-12-23 23:00");
});

test("整块挪：长短不变，对齐到 15 分钟，一天之内的不会拖到第二天", () => {
  const meeting = span("14:00", "15:30");
  assert.deepEqual(movedTo(meeting, "2026-12-24", 607), span("10:00", "11:30", "2026-12-24"));
  assert.deepEqual(movedTo(meeting, DAY, -40), span("00:00", "01:30"));
  assert.deepEqual(movedTo(meeting, DAY, 1430), {
    start: "2026-12-23 22:30",
    end: "2026-12-24 00:00",
  });
  assert.deepEqual(movedTo(NIGHT, "2026-12-31", 1380), {
    start: "2026-12-31 23:00",
    end: "2027-01-01 03:00",
  });
});

test("跨天的，抓着第二天的那半块拖：手没动就不动，往前拖能回到前一天开始", () => {
  // 22:00 到第二天 02:00，抓着第二天的 01:00
  const grabbed = minutesInto(NIGHT, "2026-12-24", 60);
  assert.equal(grabbed, 180);
  assert.deepEqual(movedTo(NIGHT, "2026-12-24", 60 - grabbed), NIGHT);
  assert.deepEqual(movedTo(NIGHT, "2026-12-24", 180 - grabbed), {
    start: "2026-12-24 00:00",
    end: "2026-12-24 04:00",
  });
  assert.deepEqual(movedTo(NIGHT, DAY, 60 - grabbed), {
    start: "2026-12-22 22:00",
    end: "2026-12-23 02:00",
  });
});

test("拖下边改长短，至少一格", () => {
  assert.deepEqual(endedAt(span("14:00", "15:00"), DAY, 953), span("14:00", "16:00"));
  assert.deepEqual(endedAt(span("14:00", "15:00"), DAY, 600), span("14:00", "14:15"));
  assert.equal(endedAt(span("14:00", "15:00"), DAY, 1440).end, "2026-12-24 00:00");
  assert.equal(endedAt(NIGHT, "2026-12-24", 200).end, "2026-12-24 03:15");
});

test("像素换成分钟，出了格子算在边上", () => {
  assert.deepEqual([-5, 90, 9999].map(minutesAt), [0, 90, 1440]);
});

test("改了开始，结束跟着挪", () => {
  assert.deepEqual(startAt(span("14:00", "15:30"), "2026-12-24 23:00"), {
    start: "2026-12-24 23:00",
    end: "2026-12-25 00:30",
  });
  assert.deepEqual(startAt(TRIP, "2026-12-30"), { start: "2026-12-30", end: "2027-01-01" });
});

test("全天和定时间的换来换去", () => {
  assert.deepEqual(toAllDay(span("14:00", "15:00")), { start: DAY, end: DAY });
  assert.deepEqual(toAllDay(NIGHT), { start: DAY, end: "2026-12-24" });
  assert.deepEqual(
    toTimed({ start: DAY, end: DAY }, { from: "14:00", to: "15:00" }),
    span("14:00", "15:00"),
  );
  // 到 0 点结束的，拨过去再拨回来还是到 0 点
  const late = { start: "2026-12-23 22:00", end: "2026-12-24 00:00" };
  assert.deepEqual(toTimed(toAllDay(late), { from: "22:00", to: "00:00" }), late);
});

test("新建时先填上的一小时", () => {
  assert.deepEqual(nextSlot(weekOf(DAY), "2026-12-23 14:30"), span("15:00", "16:00"));
  assert.deepEqual(nextSlot(weekOf(DAY), "2026-12-23 14:10"), span("14:30", "15:30"));
  assert.deepEqual(
    nextSlot(["2026-12-28", "2026-12-29"], "2026-12-23 14:30"),
    span("10:00", "11:00", "2026-12-28"),
  );
});
