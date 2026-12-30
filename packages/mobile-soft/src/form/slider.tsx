import { type ReactNode, useEffect, useState } from "react";
import { type AccessibilityActionEvent, View } from "react-native";
import {
  GestureDetector,
  useCompetingGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { cx } from "../common/lib";
import { move } from "../common/motion";
import { Text } from "../common/text";

/** 圆钮的直径 */
const KNOB = 28;

/** 范围：最小值和最大值 */
export type SliderRange = [number, number];

export type SliderProps<Value extends number | SliderRange> = {
  label: string;
  /** 传一个数是单值，传两个数是范围 */
  value: Value;
  /** 拖动中每跨过一格调用一次 */
  onValueChange?: (value: Value) => void;
  /** 右上角的当前值，读屏也念它，例如 (value) => `${value} 公里`。默认只写数字，范围写成“20–60” */
  formatValue?: (value: Value) => string;
  min?: number;
  max?: number;
  /** 每一格多大 */
  step?: number;
  /** 标签换成小标题的字号：在筛选面板里和别的小标题排在一起时用 */
  heading?: boolean;
  disabled?: boolean;
  /** 只用来排布，例如 mt-4 */
  className?: string;
  testID?: string;
};

type Scale = { min: number; max: number; step: number };

/** 落到最近的一格 */
function snap(value: number, { min, max, step }: Scale) {
  "worklet";
  const stepped = min + Math.round((value - min) / step) * step;
  // 去掉 0.1 + 0.2 这类小数误差
  return Math.min(max, Math.max(min, Math.round(stepped * 1e6) / 1e6));
}

/**
 * 滑块 Slider：对精度要求不高的范围调整，旁边始终显示当前值。
 * 拖到头时圆钮停在屏幕边缘附近，Android 上会碰到系统的返回手势：左右至少留 16，要完全避开得由项目用原生代码排除
 */
export function Slider<Value extends number | SliderRange>({
  label,
  min = 0,
  max = 100,
  step = 1,
  heading = false,
  disabled = false,
  className,
  testID,
  ...rest
}: SliderProps<Value>) {
  // 单值和范围只有这三项的类型不同，里面不分开写，按 value 的形状区分
  const { value, onValueChange, formatValue } = rest as Pick<
    SliderProps<number | SliderRange>,
    "value" | "onValueChange" | "formatValue"
  >;
  const values = typeof value === "number" ? [value] : value;
  const [first = min, second = max] = values;
  const count = values.length;
  const scale = { min, max, step };

  const [pressed, setPressed] = useState(false);
  const ratioOf = (at: number) => (max > min ? (at - min) / (max - min) : 0);
  /** 每个圆钮走到了哪里，从 0 到 1 */
  const ratios = [useSharedValue(ratioOf(first)), useSharedValue(ratioOf(second))] as const;
  const [firstRatio, secondRatio] = ratios;
  const firstTarget = ratioOf(first);
  const secondTarget = ratioOf(second);
  // 拖动时跟着手指走；松手后停到最近的一格，使用方没有采用新的值时回到原位
  useEffect(() => {
    if (pressed) return;
    firstRatio.set(move(firstTarget));
    secondRatio.set(move(secondTarget));
  }, [pressed, firstTarget, secondTarget, firstRatio, secondRatio]);

  /** 第 index 个圆钮最多能到哪里：范围的两个可以靠在一起，不能互相越过 */
  const limits = (index: number, all: readonly number[], from: number, to: number) => {
    "worklet";
    return [index > 0 ? (all[index - 1] ?? from) : from, all[index + 1] ?? to] as const;
  };
  const report = (index: number, next: number) => {
    if (next === values[index]) return;
    onValueChange?.(
      typeof value === "number" ? next : index === 0 ? [next, value[1]] : [value[0], next],
    );
  };

  const width = useSharedValue(0);
  const active = useSharedValue(0);
  const grab = useSharedValue(0);
  const reported = useSharedValue(0);
  const centerOf = (index: number) => {
    "worklet";
    const travel = width.get() - count * KNOB;
    return (index + 0.5) * KNOB + (ratios[index]?.get() ?? 0) * travel;
  };
  const nearest = (x: number) => {
    "worklet";
    return count > 1 && Math.abs(x - centerOf(1)) < Math.abs(x - centerOf(0)) ? 1 : 0;
  };
  /** 圆钮的中心放到 x 时走到了哪里 */
  const ratioAt = (index: number, x: number) => {
    "worklet";
    const all = ratios.slice(0, count).map((ratio) => ratio.get());
    const [from, to] = limits(index, all, 0, 1);
    const ratio = (x - (index + 0.5) * KNOB) / Math.max(1, width.get() - count * KNOB);
    return Math.min(to, Math.max(from, ratio));
  };
  const valueAt = (ratio: number) => {
    "worklet";
    return snap(min + ratio * (max - min), scale);
  };

  const pan = usePanGesture({
    enabled: !disabled,
    // 横着拖才响应，竖着滑留给页面滚动
    activeOffsetX: [-6, 6],
    failOffsetY: [-10, 10],
    hitSlop: { vertical: 2 },
    onBegin: (event) => {
      "worklet";
      const index = nearest(event.x);
      active.set(index);
      reported.set(values[index] ?? min);
      scheduleOnRN(setPressed, true);
    },
    onActivate: (event) => {
      "worklet";
      // 从圆钮上开始拖，圆钮和手指的距离不变；从别处开始，圆钮跳到手指下面
      const distance = event.x - centerOf(active.get());
      grab.set(Math.abs(distance) <= KNOB ? distance : 0);
    },
    onUpdate: (event) => {
      "worklet";
      const index = active.get();
      const ratio = ratioAt(index, event.x - grab.get());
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
    hitSlop: { vertical: 2 },
    onActivate: (event) => {
      "worklet";
      const index = nearest(event.x);
      // 点在圆钮上不动
      if (Math.abs(event.x - centerOf(index)) <= KNOB / 2) return;
      scheduleOnRN(report, index, valueAt(ratioAt(index, event.x)));
    },
  });

  const gesture = useCompetingGestures(pan, tap);

  // 读屏一次调一成，格子更大时调一格
  const jump = Math.max(step, Math.round((max - min) / 10 / step) * step);
  const adjustable = (index: number, name: string, text: string) => ({
    accessible: true,
    accessibilityRole: "adjustable" as const,
    accessibilityLabel: name,
    accessibilityState: { disabled },
    accessibilityValue: { min, max, now: values[index], text },
    accessibilityActions: disabled ? [] : [{ name: "increment" }, { name: "decrement" }],
    onAccessibilityAction: ({ nativeEvent }: AccessibilityActionEvent) => {
      const [from, to] = limits(index, values, min, max);
      const change = nativeEvent.actionName === "increment" ? jump : -jump;
      const next = snap((values[index] ?? min) + change, scale);
      report(index, Math.min(to, Math.max(from, next)));
    },
  });

  const text = formatValue ? formatValue(value) : values.join("–");
  return (
    <View {...(count === 1 && adjustable(0, label, text))} testID={testID} className={className}>
      <View className="flex-row justify-between gap-3">
        <Text
          className={cx(
            "shrink",
            heading ? "text-soft-lg font-semibold" : "text-soft-md font-medium",
            disabled ? "text-soft-text-disabled" : "text-soft-text-primary",
          )}
        >
          {label}
        </Text>
        <Text
          className={cx(
            "text-soft-md",
            disabled ? "text-soft-text-disabled" : "text-soft-text-secondary",
          )}
        >
          {text}
        </Text>
      </View>
      <GestureDetector gesture={gesture}>
        <View
          collapsable={false}
          onLayout={(event) => width.set(event.nativeEvent.layout.width)}
          className="h-11"
        >
          {/* 轨道被圆钮分成几段，靠圆钮的一头也是圆的 */}
          {Array.from({ length: count + 1 }, (_, index) => (
            <Lane key={index} index={index} count={count}>
              <Segment
                from={ratios[index - 1]}
                to={index < count ? ratios[index] : undefined}
                className={
                  index < count - 1 || index === count
                    ? "bg-soft-border-default"
                    : disabled
                      ? "bg-soft-text-disabled"
                      : "bg-soft-border-selected"
                }
              />
            </Lane>
          ))}
          {values.map((at, index) => (
            <Lane key={index} index={index} count={count}>
              <Knob
                ratio={ratios[index] ?? firstRatio}
                pressed={pressed}
                disabled={disabled}
                {...(count > 1 &&
                  adjustable(index, `${label}，${index === 0 ? "最小值" : "最大值"}`, String(at)))}
              />
            </Lane>
          ))}
        </View>
      </GestureDetector>
    </View>
  );
}

/** 去掉所有圆钮以后剩下的长度，就是能走的距离。第 index 段和第 index 个圆钮，左边让出前面几个圆钮的位置 */
function Lane({ index, count, children }: { index: number; count: number; children: ReactNode }) {
  return (
    <View
      pointerEvents="box-none"
      className="absolute inset-y-0 justify-center"
      style={{ left: index * KNOB, right: (count - index) * KNOB }}
    >
      {children}
    </View>
  );
}

/** 一段轨道。from、to 是两头的圆钮，没有圆钮的一头到底 */
function Segment({
  from,
  to,
  className,
}: {
  from?: SharedValue<number>;
  to?: SharedValue<number>;
  className: string;
}) {
  const ends = useAnimatedStyle(() => ({
    left: `${(from ? from.get() : 0) * 100}%`,
    right: `${(1 - (to ? to.get() : 1)) * 100}%`,
  }));
  return (
    <Animated.View pointerEvents="none" style={[{ position: "absolute" }, ends]}>
      <View className={cx("h-1.5 rounded-soft-full", className)} />
    </Animated.View>
  );
}

function Knob({
  ratio,
  pressed,
  disabled,
  ...accessibility
}: {
  ratio: SharedValue<number>;
  pressed: boolean;
  disabled: boolean;
}) {
  const place = useAnimatedStyle(() => ({ left: `${ratio.get() * 100}%` }));
  return (
    <Animated.View
      {...accessibility}
      style={[{ position: "absolute", width: KNOB, height: KNOB }, place]}
    >
      <View
        className={cx(
          "h-7 w-7 rounded-soft-full border-[1.5px] bg-soft-control-knob",
          disabled ? "border-soft-text-disabled" : "border-soft-border-selected",
          pressed ? "shadow-soft-md" : "shadow-soft-sm",
        )}
      >
        {/* 拖动时描边变粗，盖住原来的描边 */}
        <View
          className={cx(
            "absolute -inset-[1.5px] rounded-soft-full border-[7px] border-soft-border-selected transition-opacity duration-100",
            pressed ? "opacity-100" : "opacity-0",
          )}
        />
      </View>
    </Animated.View>
  );
}
