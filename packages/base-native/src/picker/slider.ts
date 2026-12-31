import { useEffect, useState } from "react";
import type { AccessibilityActionEvent, LayoutChangeEvent, ViewProps } from "react-native";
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
  limitsOf,
  nearestKnob,
  ratioAt,
  type SliderTrack,
  snapToStep,
  spokenStep,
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
  min: number;
  max: number;
  /** 每一格多大 */
  step: number;
  /** 圆钮的直径，算手指对着哪里用 */
  knob: number;
  disabled?: boolean;
  /** 读屏念的名字 */
  label: string;
  /** 单值时读屏念的当前值 */
  text: string;
  /** 范围时，两个圆钮各接在名字后面念什么，例如“最小值”“最大值” */
  knobLabels: readonly [string, string];
};

export type SliderState = {
  /** 手指按着，圆钮换成按下的样子 */
  pressed: boolean;
  /** 接在轨道那一块上 */
  gesture: ComposedGesture;
  /** 每个圆钮走到了哪里，从 0 到 1，个数和 value 一样 */
  ratios: readonly SharedValue<number>[];
  /** 展开到最外层：单值时整个滑块念成一项；范围时是空的，读屏停在两个圆钮上 */
  root: ViewProps;
  /** 展开到手势里面的那个 View 上，量宽和高 */
  track: Pick<ViewProps, "collapsable" | "onLayout">;
  /** 展开到每个圆钮上，单值时是空的 */
  knobs: readonly ViewProps[];
  /**
   * 第 index 段轨道、第 index 个圆钮所在的那一条左右让出多少。
   * 让出所有圆钮以后剩下的就是能走的距离，里面的位置直接按 ratios 写成百分比
   */
  lane: (index: number) => { left: number; right: number };
};

/** 滑块怎么跟手、松手停在哪、读屏怎么调。规格见 docs/mobile/behavior.md */
export function useSlider({
  motion,
  value,
  onValueChange,
  min,
  max,
  step,
  knob,
  disabled = false,
  label,
  text,
  knobLabels,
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

  const jump = spokenStep(scale);
  const adjustable = (index: number, name: string, now: string): ViewProps => ({
    accessible: true,
    accessibilityRole: "adjustable",
    accessibilityLabel: name,
    accessibilityState: { disabled },
    accessibilityValue: { min, max, now: values[index], text: now },
    accessibilityActions: disabled ? [] : [{ name: "increment" }, { name: "decrement" }],
    onAccessibilityAction: ({ nativeEvent }: AccessibilityActionEvent) => {
      const [from, to] = limitsOf(index, values, min, max);
      const change = nativeEvent.actionName === "increment" ? jump : -jump;
      const next = snapToStep((values[index] ?? min) + change, scale);
      report(index, Math.min(to, Math.max(from, next)));
    },
  });

  return {
    pressed,
    gesture,
    ratios,
    root: count === 1 ? adjustable(0, label, text) : {},
    track: {
      collapsable: false,
      onLayout: (event: LayoutChangeEvent) => {
        width.set(event.nativeEvent.layout.width);
        measure(event);
      },
    },
    knobs: values.map((at, index) =>
      count === 1
        ? {}
        : adjustable(index, `${label}，${knobLabels[index === 0 ? 0 : 1]}`, String(at)),
    ),
    lane: (index) => ({ left: index * knob, right: (count - index) * knob }),
  };
}
