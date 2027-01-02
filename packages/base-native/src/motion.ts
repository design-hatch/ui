/*
 * 动效怎么计时。时长和缓动由组件库传进来：组件库里写一次 createMotion，组件都用它返回的那一份。
 *
 * withTiming 默认跟随系统的“减弱动态效果”：打开以后直接到终点，不用另外处理。循环的动画不会自己停，要自己处理。
 */

import { useEffect, useState } from "react";
import {
  type EasingFunction,
  type EasingFunctionFactory,
  type SharedValue,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

/**
 * 三档时长的名字，从短到长，各是多少毫秒由组件库定
 *
 * - `fast`：最短，离开时用
 * - `normal`：中间，淡入、原位出现、原位换内容时用
 * - `slow`：最长，从屏幕边缘滑入时用
 */
export type MotionSpeed = "fast" | "normal" | "slow";

/**
 * 三条缓动的名字，各是什么曲线由组件库定
 *
 * - `standard`：原地变化时用，例如开关的圆钮滑到新位置
 * - `enter`：出现时用
 * - `exit`：离开时用
 */
export type MotionCurve = "standard" | "enter" | "exit";

/** Reanimated 的缓动，例如 Easing.bezier(0.2, 0, 0, 1) */
export type MotionEasing = EasingFunction | EasingFunctionFactory;

/** 组件库的动效数值，交给 createMotion */
export type MotionConfig = {
  /** 三档时长，单位毫秒 */
  duration: Readonly<Record<MotionSpeed, number>>;
  /** 三条缓动 */
  easing: Readonly<Record<MotionCurve, MotionEasing>>;
};

/**
 * 出现用哪一档。离开自动快一档，不用另外写
 *
 * - `normal`：淡入、原位出现的用，例如对话框
 * - `slow`：从屏幕边缘滑入的用，例如底部弹层
 */
export type PresenceSpeed = "normal" | "slow";

export type PresenceTimingResult = {
  /** 时长，单位毫秒 */
  duration: number;
  /** 缓动 */
  easing: MotionEasing;
};

/** 出现或离开这一下用的时长和缓动，直接传给 withTiming。离开比出现快一档：normal 用 fast，slow 用 normal */
export function presenceTiming(
  { duration, easing }: MotionConfig,
  speed: PresenceSpeed,
  visible: boolean,
): PresenceTimingResult {
  if (visible) return { duration: duration[speed], easing: easing.enter };

  const leaveSpeed = speed === "slow" ? "normal" : "fast";
  return { duration: duration[leaveSpeed], easing: easing.exit };
}

export type Presence = {
  /** 要不要渲染：离开的动画放完才变成 false */
  mounted: boolean;
  /** 0 是没出现，1 是完全出现 */
  progress: SharedValue<number>;
};

export type PresenceOptions = {
  /**
   * 出现和离开用哪一档时长，默认 normal。各档是多少毫秒，看组件库传给 createMotion 的 duration。
   * 按出现来选就行，离开自动快一档：
   * - normal：淡入、原位出现的用，例如对话框。出现用 normal，离开用 fast
   * - slow：从屏幕边缘滑入的用，例如底部弹层。出现用 slow，离开用 normal
   *
   * 它只管时长，缓动固定：出现用 enter，离开用 exit
   */
  speed?: PresenceSpeed;
  /**
   * 内容能被看见了没有，例如 Modal 的窗口显示出来了没有。默认 true。
   * false 时照常挂载（mounted 为 true），但 progress 停在 0，变成 true 才开始出现的动画；离开不看它
   */
  ready?: boolean;
};

/** createMotion 返回的一份动效。基础库里要放动画的部件都收它，例如 Overlay 的 motion 参数 */
export type Motion = MotionConfig & {
  /**
   * 原地变化，例如开关的圆钮滑到新位置、松手后归位：用 standard 缓动走到 to，speed 默认 normal。
   * 返回值交给 shared value 的 set。是 worklet，手势回调里也能直接调用
   */
  move: (to: number, speed?: MotionSpeed) => number;
  /**
   * 出现和离开。visible 变成 true 时 progress 用 enter 缓动走到 1，变成 false 时用 exit 缓动回到 0，
   * 离开比出现快一档；离开的动画放完 mounted 才变成 false
   */
  usePresence: (visible: boolean, options?: PresenceOptions) => Presence;
};

/**
 * 收下组件库的时长和缓动，返回按这些数值计时的 move 和 usePresence。
 * 组件库在模块最外层调用一次，不要写在组件里：返回的 usePresence 是 hook，每次渲染都得是同一个
 */
export function createMotion(config: MotionConfig): Motion {
  const { duration, easing } = config;

  function move(to: number, speed: MotionSpeed = "normal") {
    "worklet";
    return withTiming(to, { duration: duration[speed], easing: easing.standard });
  }

  function usePresence(
    visible: boolean,
    { speed = "normal", ready = true }: PresenceOptions = {},
  ): Presence {
    const [mounted, setMounted] = useState(visible);
    const progress = useSharedValue(0);
    if (visible && !mounted) setMounted(true);

    useEffect(() => {
      const timing = presenceTiming(config, speed, visible);

      if (visible) {
        if (ready) progress.set(withTiming(1, timing));
        return;
      }

      progress.set(
        withTiming(0, timing, (finished) => {
          if (finished) scheduleOnRN(setMounted, false);
        }),
      );
    }, [visible, ready, speed, progress]);

    return { mounted, progress };
  }

  return { duration, easing, move, usePresence };
}
