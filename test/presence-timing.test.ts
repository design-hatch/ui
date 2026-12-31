import assert from "node:assert/strict";
import { test } from "node:test";
import {
  leaveSpeed,
  type MotionConfig,
  type MotionEasing,
  presenceTiming,
} from "../packages/base-native/src/motion/internal/presence-timing.ts";

/** 只用来认出是哪一条缓动 */
const curve = (name: string) => Object.assign((t: number) => t, { curve: name }) as MotionEasing;

const config: MotionConfig = {
  duration: { fast: 100, normal: 200, slow: 300 },
  easing: { standard: curve("standard"), enter: curve("enter"), exit: curve("exit") },
};

test("离开比出现快一档", () => {
  assert.equal(leaveSpeed("normal"), "fast");
  assert.equal(leaveSpeed("slow"), "normal");
});

test("淡入的浮层：出现用 normal 和 enter，离开用 fast 和 exit", () => {
  assert.deepEqual(presenceTiming(config, "normal", true), {
    duration: 200,
    easing: config.easing.enter,
  });
  assert.deepEqual(presenceTiming(config, "normal", false), {
    duration: 100,
    easing: config.easing.exit,
  });
});

test("从屏幕边缘滑入的：出现用 slow，离开用 normal", () => {
  assert.deepEqual(presenceTiming(config, "slow", true), {
    duration: 300,
    easing: config.easing.enter,
  });
  assert.deepEqual(presenceTiming(config, "slow", false), {
    duration: 200,
    easing: config.easing.exit,
  });
});

test("时长按组件库传进来的算，不用固定的数", () => {
  const dense: MotionConfig = { ...config, duration: { fast: 80, normal: 160, slow: 240 } };
  assert.equal(presenceTiming(dense, "slow", true).duration, 240);
  assert.equal(presenceTiming(dense, "slow", false).duration, 160);
  assert.equal(presenceTiming(dense, "normal", false).duration, 80);
});
