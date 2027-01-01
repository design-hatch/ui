import { useEffect, useState } from "react";
import type { LayoutChangeEvent, ViewProps } from "react-native";
import {
  type ComposedGesture,
  useCompetingGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import { type SharedValue, useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import type { Motion } from "../motion/motion";
import {
  knobCenter,
  nearestKnob,
  ratioAt,
  type SliderTrack,
  snapToStep,
} from "./internal/slider-scale";
import { useTouchArea } from "../press/internal/touch-area";

/** 范围：最小值和最大值 */
export type SliderRange = [number, number];

export type SliderOptions = {
  /** 所在组件库的那一份动效：松手后停到一格、从外面改值时用它的 move */
  motion: Motion;
  /** 传一个数是单值，传两个数是范围 */
  value: number | SliderRange;
  /** 拖动中每跨过一格调用一次，形状和 value 一样 */
  onValueChange?: (value: number | SliderRange) => void;
  /** 最小值 */
  min: number;
  /** 最大值 */
  max: number;
  /** 每一格多大 */
  step: number;
  /** 圆钮的直径，算手指对着哪里用 */
  knob: number;
  /** 禁用：不能拖，点轨道也没有反应。默认不禁用 */
  disabled?: boolean;
};

export type SliderState = {
  /** 手指按着，圆钮换成按下的样子 */
  pressed: boolean;
  /** 接在轨道那一块上 */
  gesture: ComposedGesture;
  /** 每个圆钮走到了哪里，从 0 到 1，个数和 value 一样 */
  ratios: readonly SharedValue<number>[];
  /** 展开到手势里面的那个 View 上，量宽和高 */
  track: Pick<ViewProps, "collapsable" | "onLayout">;
  /**
   * 第 index 段轨道、第 index 个圆钮所在的那一条左右让出多少。
   * 让出所有圆钮以后剩下的就是能走的距离，里面的位置直接按 ratios 写成百分比
   */
  lane: (index: number) => {
    /** 左边让出多少 */
    left: number;
    /** 右边让出多少 */
    right: number;
  };
};

/** 滑块怎么跟手、松手停在哪。规格见 docs/mobile/behavior.md */
export function useSlider({
  motion,
  value,
  onValueChange,
  min,
  max,
  step,
  knob,
  disabled = false,
}: SliderOptions): SliderState {
  const { move } = motion;
  const values = typeof value === "number" ? [value] : value;
  const [first = min, second = max] = values;
  const count = values.length;
  const scale = { min, max, step };

  const [pressed, setPressed] = useState(false);
  const ratioOf = (at: number) => (max > min ? (at - min) / (max - min) : 0);
  const firstRatio = useSharedValue(ratioOf(first));
  const secondRatio = useSharedValue(ratioOf(second));
  const ratios = count > 1 ? [firstRatio, secondRatio] : [firstRatio];
  const firstTarget = ratioOf(first);
  const secondTarget = ratioOf(second);
  // 拖动时跟着手指走；松手后停到最近的一格，使用方没有采用新的值时回到原位
  useEffect(() => {
    if (pressed) return;
    firstRatio.set(move(firstTarget));
    secondRatio.set(move(secondTarget));
  }, [pressed, firstTarget, secondTarget, firstRatio, secondRatio, move]);

  const report = (index: number, next: number) => {
    if (next === values[index]) return;
    onValueChange?.(
      typeof value === "number" ? next : index === 0 ? [next, value[1]] : [value[0], next],
    );
  };

  const { slop, measure } = useTouchArea();
  const width = useSharedValue(0);
  const active = useSharedValue(0);
  const grab = useSharedValue(0);
  const reported = useSharedValue(0);
  const trackNow = (): SliderTrack => {
    "worklet";
    return { width: width.get(), knob, ratios: ratios.map((ratio) => ratio.get()) };
  };
  const valueAt = (ratio: number) => {
    "worklet";
    return snapToStep(min + ratio * (max - min), scale);
  };

  const pan = usePanGesture({
    enabled: !disabled,
    // 横着拖才响应，竖着滑留给页面滚动
    activeOffsetX: [-6, 6],
    failOffsetY: [-10, 10],
    hitSlop: { vertical: slop ?? 0 },
    onBegin: (event) => {
      "worklet";
      const index = nearestKnob(event.x, trackNow());
      active.set(index);
      reported.set(values[index] ?? min);
      scheduleOnRN(setPressed, true);
    },
    onActivate: (event) => {
      "worklet";
      // 从圆钮上开始拖，圆钮和手指的距离不变；从别处开始，圆钮跳到手指下面
      const distance = event.x - knobCenter(active.get(), trackNow());
      grab.set(Math.abs(distance) <= knob ? distance : 0);
    },
    onUpdate: (event) => {
      "worklet";
      const index = active.get();
      const ratio = ratioAt(index, event.x - grab.get(), trackNow());
      ratios[index]?.set(ratio);
      const next = valueAt(ratio);
      if (next === reported.get()) return;
      reported.set(next);
      scheduleOnRN(report, index, next);
    },
    onFinalize: () => {
      "worklet";
      scheduleOnRN(setPressed, false);
    },
  });
  const tap = useTapGesture({
    enabled: !disabled,
    hitSlop: { vertical: slop ?? 0 },
    onActivate: (event) => {
      "worklet";
      const now = trackNow();
      const index = nearestKnob(event.x, now);
      // 点在圆钮上不动
      if (Math.abs(event.x - knobCenter(index, now)) <= knob / 2) return;
      scheduleOnRN(report, index, valueAt(ratioAt(index, event.x, now)));
    },
  });
  const gesture = useCompetingGestures(pan, tap);

  return {
    pressed,
    gesture,
    ratios,
    track: {
      collapsable: false,
      onLayout: (event: LayoutChangeEvent) => {
        width.set(event.nativeEvent.layout.width);
        measure(event);
      },
    },
    lane: (index) => ({ left: index * knob, right: (count - index) * knob }),
  };
}
