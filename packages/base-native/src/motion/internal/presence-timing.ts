import type { EasingFunction, EasingFunctionFactory } from "react-native-reanimated";

// 动效里能算的部分：出现和离开各用哪一档。不引用会在 Node 里加载不了的包，test/ 里直接测。

/** 三档时长的名字，从短到长 */
export type MotionSpeed = "fast" | "normal" | "slow";

/** Reanimated 的缓动，例如 Easing.bezier(0.2, 0, 0, 1) */
export type MotionEasing = EasingFunction | EasingFunctionFactory;

/** 一套组件库的动效数值，交给 createMotion */
export type MotionConfig = {
  /** 三档时长，单位毫秒 */
  duration: Readonly<Record<MotionSpeed, number>>;
  /** 缓动：原地变化用 standard，出现用 enter，离开用 exit */
  easing: Readonly<Record<"standard" | "enter" | "exit", MotionEasing>>;
};

/** 出现用哪一档。淡入、原位出现的用 normal，从屏幕边缘滑入的用 slow */
export type PresenceSpeed = "normal" | "slow";

/** 离开比出现快一档：出现是 normal 时离开用 fast，出现是 slow 时离开用 normal */
export function leaveSpeed(speed: PresenceSpeed): MotionSpeed {
  return speed === "slow" ? "normal" : "fast";
}

/** 出现或离开这一下用的时长和缓动，直接传给 withTiming */
export function presenceTiming(
  { duration, easing }: MotionConfig,
  speed: PresenceSpeed,
  visible: boolean,
): { duration: number; easing: MotionEasing } {
  return visible
    ? { duration: duration[speed], easing: easing.enter }
    : { duration: duration[leaveSpeed(speed)], easing: easing.exit };
}
