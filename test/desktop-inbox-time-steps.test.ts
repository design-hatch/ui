import assert from "node:assert/strict";
import { test } from "node:test";
import { closestTime, floorTime, minutesOf } from "../packages/desktop/src/parts/time-steps.ts";

const free = () => false;

test("分钟按间隔排，自己写的那一分补进去", () => {
  assert.deepEqual(minutesOf(15, undefined), ["00", "15", "30", "45"]);
  assert.deepEqual(minutesOf(15, "32"), ["00", "15", "30", "32", "45"]);
  assert.equal(minutesOf(0, undefined).length, 60);
});

test("现在的时间往前取整", () => {
  assert.equal(floorTime(5, "14:33"), "14:30");
  assert.equal(floorTime(30, "09:05"), "09:00");
});

test("想要的时间不能选时，换成最近的", () => {
  assert.equal(closestTime("14:30", 5, free), "14:30");
  assert.equal(
    closestTime("08:00", 5, (time) => time < "09:10"),
    "09:10",
  );
  assert.equal(
    closestTime("08:00", 5, () => true),
    null,
  );
});

test("只在给的几个小时里找", () => {
  assert.equal(
    closestTime("09:00", 5, (time) => time < "09:10", ["09"]),
    "09:10",
  );
});
