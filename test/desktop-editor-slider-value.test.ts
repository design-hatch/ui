import assert from "node:assert/strict";
import { test } from "node:test";
import { sliderLeap, sliderSpots } from "../registry/desktop/ui/parts/slider-value.ts";

test("单值：超出的算最近的一头，不是数字的算最小值", () => {
  assert.deepEqual(sliderSpots(40, 0, 100), [40]);
  assert.deepEqual(sliderSpots(140, 0, 100), [100]);
  assert.deepEqual(sliderSpots(-3, 10, 100), [10]);
  assert.deepEqual(sliderSpots(Number.NaN, 10, 100), [10]);
  assert.deepEqual(sliderSpots(Number.POSITIVE_INFINITY, 0, 100), [100]);
});

test("范围：写反的换过来，两个各自收进范围里", () => {
  assert.deepEqual(sliderSpots([60, 20], 0, 100), [20, 60]);
  assert.deepEqual(sliderSpots([-5, 300], 0, 100), [0, 100]);
  assert.deepEqual(sliderSpots([Number.NaN, 30], 0, 100), [0, 30]);
});

test("没有长度可拖时停在最小值，例如音频还没读出来", () => {
  assert.deepEqual(sliderSpots(12, 0, 0), [0]);
  assert.deepEqual(sliderSpots(12, 5, 0), [5]);
});

test("一次走十分之一，凑成整格，最少一格", () => {
  assert.equal(sliderLeap(0, 100, 1), 10);
  assert.equal(sliderLeap(0, 1, 0.1), 0.1);
  assert.equal(sliderLeap(0, 2, 0.25), 0.25);
  assert.equal(sliderLeap(50, 200, 10), 20);
  assert.equal(sliderLeap(0, 3, 1), 1);
});
