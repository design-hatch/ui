import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type BubbleShape,
  type BubbleSide,
  bubbleWidest,
  placeBubble,
} from "../packages/base-native/src/overlay/internal/bubble-place.ts";

/** 箭头露在外面 7，再空 4，气泡离目标 11 */
const shape: BubbleShape = {
  arrow: { base: 18, height: 8, overlap: 1 },
  gap: 4,
  margin: 16,
  corner: 16,
};
const screen = { width: 400, height: 800, top: 60, bottom: 30 };
const bubble = { width: 100, height: 44 };
const place = (wanted: BubbleSide, x: number, y: number, size = bubble) =>
  placeBubble({
    wanted,
    target: { x, y, width: 40, height: 40 },
    bubble: size,
    screen,
    shape,
  });

test("四边都放得下时，放在想放的那一边，箭头指着目标正中间", () => {
  const top = place("top", 180, 400);
  assert.equal(top.side, "top");
  assert.deepEqual(top.bubble, { left: 150, top: 345 });
  assert.deepEqual(top.arrow, { left: 41, bottom: -7 });
  assert.deepEqual(place("bottom", 180, 400).bubble, { left: 150, top: 451 });
  assert.deepEqual(place("left", 180, 400).bubble, { left: 69, top: 398 });
  assert.deepEqual(place("right", 180, 400).bubble, { left: 231, top: 398 });
});

test("放不下就换到对面，安全区不算能放的地方", () => {
  assert.equal(place("top", 180, 100).side, "bottom");
  assert.equal(place("top", 180, 115).side, "top");
  assert.equal(place("bottom", 180, 690).side, "top");
  assert.equal(place("left", 20, 400).side, "right");
  assert.equal(place("right", 340, 400).side, "left");
});

test("两边都放不下，留在想放的那一边", () => {
  assert.equal(place("top", 180, 400, { width: 100, height: 600 }).side, "top");
});

test("目标靠边时气泡往里让，箭头仍然指着目标，但不进圆角", () => {
  const edge = place("top", 340, 400);
  assert.deepEqual(edge.bubble, { left: 284, top: 345 });
  assert.equal(edge.arrow.left, 66);
  const corner = place("top", 356, 400);
  assert.equal(corner.arrow.left, 66);
});

test("一行高的气泡放在左右时，箭头在正中间", () => {
  assert.equal(place("right", 100, 400).arrow.top, 13);
});

test("气泡最宽多少", () => {
  const target = { x: 40, y: 400, width: 40, height: 40 };
  assert.equal(bubbleWidest("top", target, screen, shape), 368);
  assert.equal(bubbleWidest("right", target, screen, shape), 293);
});
