/*
 * 组件库的动效数值。怎么计时在基础库的 createMotion 里，这里只传数值。
 *
 * 数值和设计变量里的 duration-*、easing-* 一致，pnpm check 会核对，要改先改设计。
 * 只换颜色的（按下、选中）不用这里的，直接写类名 transition-colors duration-100。
 * withTiming 默认跟随系统的“减弱动态效果”：打开以后直接到终点，不用另外处理；循环的动画要自己停。
 */

import { createMotion } from "@ui/base-native/motion";
import { Easing } from "react-native-reanimated";

/** 时长，单位毫秒 */
export const DURATION = { fast: 100, normal: 200, slow: 300 } as const;

/** 缓动：原地变化用 standard，出现用 enter，离开用 exit */
export const EASING = {
  standard: Easing.bezier(0.2, 0, 0, 1),
  enter: Easing.bezier(0, 0, 0, 1),
  exit: Easing.bezier(0.3, 0, 1, 1),
} as const;

/** 组件库的动效。基础库里要放动画的部件收它，例如 Overlay 的 motion 参数 */
export const motion = createMotion({ duration: DURATION, easing: EASING });

/**
 * move：手势和事件里用的原地变化，例如松手后归位，交给 shared value 的 set。
 * useMovingValue：跟着状态动的值，例如开关的圆钮、标签栏的底色。
 * usePresence：出现和离开。离开比出现快一档：出现是 normal 时离开用 fast，出现是 slow 时离开用 normal
 */
export const { move, useMovingValue, usePresence } = motion;
