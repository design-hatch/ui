import assert from "node:assert/strict";
import { test } from "node:test";
import {
  knobCenter,
  nearestKnob,
  ratioAt,
  snapToStep,
  spokenStep,
} from "../packages/base-native/src/picker/internal/slider-scale.ts";

test("落到最近的一格，不超出两头，没有小数误差", () => {
  assert.equal(snapToStep(23, { min: 0, max: 100, step: 5 }), 25);
  assert.equal(snapToStep(22, { min: 0, max: 100, step: 5 }), 20);
  assert.equal(snapToStep(0.31, { min: 0, max: 1, step: 0.1 }), 0.3);
  assert.equal(snapToStep(200, { min: 0, max: 100, step: 5 }), 100);
  assert.equal(snapToStep(-20, { min: 0, max: 100, step: 5 }), 0);
  // 从 min 开始数格子，不是从 0
  assert.equal(snapToStep(4.9, { min: 1, max: 10, step: 3 }), 4);
});

test("圆钮走的距离是轨道去掉圆钮，拖到两头圆钮不出界", () => {
  const track = { width: 328, knob: 28, ratios: [0] };
  assert.equal(knobCenter(0, track), 14);
  assert.equal(knobCenter(0, { ...track, ratios: [1] }), 314);
  assert.equal(ratioAt(0, 164, track), 0.5);
  assert.equal(ratioAt(0, -50, track), 0);
  assert.equal(ratioAt(0, 999, track), 1);
});

test("范围的两个圆钮靠在一起时值相等，不能互相越过", () => {
  const track = { width: 356, knob: 28, ratios: [0.2, 0.6] };
  assert.equal(ratioAt(0, 999, track), 0.6);
  assert.equal(ratioAt(1, 0, track), 0.2);
  const together = { ...track, ratios: [0.5, 0.5] };
  assert.equal(knobCenter(1, together) - knobCenter(0, together), 28);
});

test("动离得近的那个圆钮", () => {
  const track = { width: 356, knob: 28, ratios: [0, 1] };
  assert.equal(nearestKnob(20, track), 0);
  assert.equal(nearestKnob(300, track), 1);
  assert.equal(nearestKnob(300, { ...track, ratios: [0] }), 0);
});

test("读屏一次调一成，格子更大时调一格", () => {
  assert.equal(spokenStep({ min: 0, max: 100, step: 1 }), 10);
  assert.equal(spokenStep({ min: 0, max: 100, step: 25 }), 25);
  assert.equal(spokenStep({ min: 0, max: 5, step: 1 }), 1);
});
