/*
 * 动效怎么计时，离开的动画里显示什么。
 * 时长和缓动由组件库传进来：组件库里写一次 createMotion，组件都用它返回的那一份。
 *
 * withTiming 默认跟随系统的“减弱动态效果”：打开以后直接到终点，不用另外处理。循环的动画不会自己停，要自己处理。
 */

import { useEffect, useRef, useState } from "react";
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

/**
 * createMotion 返回的一份动效。基础库里要放动画的部件都收它，例如 Overlay 的 motion 参数。
 *
 * - 跟着状态自己动的，用 useMovingValue、usePresence，它们是 hook
 * - 手势和事件里，或者要接着动画放完做别的事的，用 move、presenceTiming，它们是普通函数
 */
export type Motion = {
  /**
   * 原地变化，例如松手后归位：返回一段走到 to 的动画，交给 shared value 的 set。
   * 用 standard 缓动，speed 默认 normal。是 worklet，手势回调里也能直接调用
   */
  move: (to: number, speed?: MotionSpeed) => number;
  /**
   * 出现或离开这一下用的时长和缓动，直接传给 withTiming，给不用 usePresence、自己写动画的部件。
   * speed 按出现来选，默认 normal；离开快一档：normal 用 fast，slow 用 normal。不是 worklet，只能在 JS 线程调用
   */
  presenceTiming: (visible: boolean, speed?: PresenceSpeed) => PresenceTimingResult;
  /**
   * 跟着 to 动的值：to 变了就用 move 滑过去，speed 默认 normal，例如标签栏的底色、开关的圆钮、进度条。
   * 第一次，以及从没有位置变成有位置时，直接放好，不从别处滑进来。
   *
   * to 的单位由组件定，例如第几项、横向坐标、开关的 0 和 1：
   * - 不小于 0：停在这里
   * - 负数：没有位置，例如一项都没选中。值直接变成它，画不画由组件决定；findIndex 找不到时的 -1 可以直接传。
   *   所以不能用来做会到负数的位移
   * - undefined：还没量出来，先停在原处；一开始就是 undefined 时，值是 -1
   *
   * 值只由它来写。手势也要改同一个值的，自己建 shared value，用 move
   */
  useMovingValue: (to: number | undefined, speed?: MotionSpeed) => SharedValue<number>;
  /**
   * 出现和离开。visible 变成 true 时 progress 用 enter 缓动走到 1，变成 false 时用 exit 缓动回到 0，
   * 离开比出现快一档；离开的动画放完 mounted 才变成 false
   */
  usePresence: (visible: boolean, options?: PresenceOptions) => Presence;
};

/**
 * 收下组件库的时长和缓动，返回按这些数值计时的一份动效。
 * 组件库在模块最外层调用一次，不要写在组件里：返回的有 hook，每次渲染都得是同一个
 */
export function createMotion({ duration, easing }: MotionConfig): Motion {
  function move(to: number, speed: MotionSpeed = "normal") {
    "worklet";
    return withTiming(to, { duration: duration[speed], easing: easing.standard });
  }

  function presenceTiming(visible: boolean, speed: PresenceSpeed = "normal"): PresenceTimingResult {
    if (visible)
      return {
        duration: duration[speed],
        easing: easing.enter,
      };

    return {
      duration: duration[speed === "slow" ? "normal" : "fast"],
      easing: easing.exit,
    };
  }

  function useMovingValue(to: number | undefined, speed?: MotionSpeed): SharedValue<number> {
    const value = useSharedValue(to ?? -1);
    // 上一次要去哪里。不读 value：滑动途中它是中间的数，在 JS 线程读还要等界面线程
    const previous = useRef(to ?? -1);

    useEffect(() => {
      if (to === undefined || to === previous.current) return;

      // 有一头是没有位置，就没有可滑的起点或终点，直接放好
      const jumps = previous.current < 0 || to < 0;
      value.set(jumps ? to : move(to, speed));
      previous.current = to;
    }, [to, speed, value]);

    return value;
  }

  // 渲不渲染不能直接看 visible：一变成 false 就卸载的话，离开的动画没东西可放。所以另外记一个 mounted
  function usePresence(
    visible: boolean,
    { speed = "normal", ready = true }: PresenceOptions = {},
  ): Presence {
    const [mounted, setMounted] = useState(visible);
    // 动画走到哪了。从 0 开始，所以一挂载就 visible 的也会放一遍出现的动画
    const progress = useSharedValue(0);
    // 渲染时直接改，React 会马上带着新值重新渲染；放进 useEffect 要晚一次渲染
    if (visible && !mounted) setMounted(true);

    useEffect(() => {
      const timing = presenceTiming(visible, speed);

      // 出现：还没 ready 就先不动，ready 变成 true 时这个 effect 会再跑一次
      if (visible) {
        if (ready) progress.set(withTiming(1, timing));
        return;
      }

      // 离开：从当前位置走回 0，放完再卸载。
      // 中途又变成 visible 时，这个动画被新的打断，finished 是 false，不会卸载。
      // 回调跑在界面线程，setMounted 要用 scheduleOnRN 交回 JS 线程执行
      progress.set(
        withTiming(0, timing, (finished) => {
          if (finished) scheduleOnRN(setMounted, false);
        }),
      );
    }, [visible, ready, speed, progress]);

    return { mounted, progress };
  }

  return { move, presenceTiming, useMovingValue, usePresence };
}

/**
 * 关闭时留住内容，直到离开的动画放完。和 usePresence 一起用：它管什么时候卸载，这个管卸载前显示什么。
 *
 * 页面关闭面板时，常会同时把内容清空。直接显示收到的内容，面板还在收起，里面就已经空了。
 * 改成显示它返回的：open 是 true 时就是传入的 value；变成 false 以后，一直是关闭前的最后一份，再打开才换新的。
 *
 * 例如 `const content = useKept(visible, children)`，下面渲染 content，不渲染 children。
 * 放在 Overlay 里的内容不用写，Overlay 已经这样做了。
 *
 * value 要传组件收到的参数，不要在调用时新建，例如 `useKept(visible, { title })`：
 * 每次渲染都是一个新对象，会被当成内容变了，不停地重新渲染，最后报错
 */
export function useKept<Value>(open: boolean, value: Value): Value {
  // 放在对象里存：value 可能是函数，直接交给 useState，React 会去调用它，存下的是返回值
  const [kept, setKept] = useState({ value });

  // 开着时内容变了就记下来。渲染时直接改，不放进 useEffect，不然要晚一次渲染
  if (open && kept.value !== value) {
    setKept({ value });
    return value;
  }

  return kept.value;
}
