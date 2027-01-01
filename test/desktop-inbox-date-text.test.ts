import assert from "node:assert/strict";
import { test } from "node:test";
import { parseDateText } from "../packages/desktop/src/common/date.ts";
import { readPart, whyNotDate } from "../packages/desktop/src/parts/date-text.ts";

const why = (type: "date" | "datetime" | "time", text: string) => {
  assert.equal(parseDateText(type, text), null, `${text} 应该认不出来`);
  return whyNotDate(type, text, parseDateText);
};

test("像日期但是没有这一天的，和写法不对的，原因不一样", () => {
  assert.equal(why("date", "2026-13-25"), "没有这个日期");
  assert.equal(why("date", "2026/2/30"), "没有这个日期");
  assert.equal(why("date", "20261340"), "没有这个日期");
  assert.equal(why("date", "明天"), "写成 2026-12-26 这样的日期");
});

test("时间", () => {
  assert.equal(why("time", "25:30"), "没有这个时间");
  assert.equal(why("time", "25：30"), "没有这个时间");
  assert.equal(why("time", "下午两点"), "写成 14:30 这样的时间");
});

test("日期和时间：分得清错在哪一半", () => {
  assert.equal(why("datetime", "2026-12-25 25:30"), "没有这个时间");
  assert.equal(why("datetime", "2026-13-25 14:30"), "没有这个日期");
  assert.equal(why("datetime", "2026-12-25"), "还要写上时间，例如 14:30");
  assert.equal(why("datetime", "随便写的"), "写成 2026-12-26 14:30 这样的日期和时间");
});

test("写好一半的，认得出的那一半留给日历", () => {
  const read = (text: string) => readPart("datetime", text, parseDateText);
  assert.equal(read("2026-12-30 14:30"), "2026-12-30 14:30");
  assert.equal(read("2026-12-30T14:30"), "2026-12-30 14:30");
  assert.equal(read("2026-12-30"), "2026-12-30");
  assert.equal(read("2026/12/30 "), "2026-12-30");
  assert.equal(read("2026年12月30日 1"), "2026-12-30");
  assert.equal(read("2026-12-30 25:30"), "2026-12-30");
  assert.equal(read("9:05"), "09:05");
  assert.equal(read("2026-12-3x"), null);
  assert.equal(read("2026-02-30 14:30"), null);
  assert.equal(read(""), null);
});

test("外面给的写法不对时，换成统一的，认不出来的当没有", () => {
  const read = (text: string) => readPart("date", text, parseDateText);
  assert.equal(read("2026/12/26"), "2026-12-26");
  for (const text of ["2026-13-25", "明天", "1798300800000", "2026-12-26T14:30:00Z"])
    assert.equal(read(text), null, text);
  assert.equal(readPart("time", "25:30", parseDateText), null);
});
