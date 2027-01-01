import assert from "node:assert/strict";
import { test } from "node:test";
import { nearestDay } from "../packages/desktop/src/parts/nearest-day.ts";

const january = Array.from(
  { length: 31 },
  (_, index) => `2027-01-${String(index + 1).padStart(2, "0")}`,
);
const none = () => false;

test("能选就是那一天", () => {
  assert.equal(nearestDay(january, "2027-01-24", none), "2027-01-24");
});

test("不能选时找最近的，一样近要前面的", () => {
  const weekend = (day: string) => [0, 6].includes(new Date(`${day}T00:00Z`).getUTCDay());
  // 24 日是星期日，22 日星期五，25 日星期一
  assert.equal(nearestDay(january, "2027-01-24", weekend), "2027-01-25");
  assert.equal(nearestDay(january, "2027-01-23", weekend), "2027-01-22");
  const only = (day: string) => day !== "2027-01-10" && day !== "2027-01-20";
  assert.equal(nearestDay(january, "2027-01-15", only), "2027-01-10");
});

test("只能选到月初的几天，也找得到", () => {
  assert.equal(
    nearestDay(january, "2027-01-24", (day) => day > "2027-01-10"),
    "2027-01-10",
  );
  assert.equal(
    nearestDay(january, "2027-01-01", (day) => day < "2027-01-31"),
    "2027-01-31",
  );
});

test("这个月没有 31 日，就是最后一天", () => {
  const february = january.slice(0, 28).map((day) => day.replace("-01-", "-02-"));
  assert.equal(nearestDay(february, "2027-02-31", none), "2027-02-28");
});

test("一天都不能选", () => {
  assert.equal(
    nearestDay(january, "2027-01-24", () => true),
    null,
  );
});
