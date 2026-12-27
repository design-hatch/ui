import assert from "node:assert/strict";
import { test } from "node:test";
import { parseDateText } from "../registry/desktop/ui/common/date.ts";
import { whyNotDate } from "../registry/desktop/ui/parts/date-text.ts";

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
