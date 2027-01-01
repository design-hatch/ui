import type { ReactNode } from "react";
import { View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import { type SliderRange, useSlider } from "@ui/base-native/slider";
import { cx } from "../common/lib";
import { motion } from "../common/motion";
import { Text } from "../common/text";
import { useDisabled } from "../common/environment";

export type { SliderRange } from "@ui/base-native/slider";

/** 圆钮的直径 */
const KNOB = 28;

export type SliderProps<Value extends number | SliderRange> = {
  /** 左上角的标签，写调的是什么，例如“音量” */
  label: string;
  /** 传一个数是单值，传两个数是范围 */
  value: Value;
  /** 拖动中每跨过一格调用一次 */
  onValueChange?: (value: Value) => void;
  /** 右上角的当前值，例如 (value) => `${value} 分钟`。默认只写数字，范围写成“20–60” */
  formatValue?: (value: Value) => string;
  /** 最小值，默认 0 */
  min?: number;
  /** 最大值，默认 100 */
  max?: number;
  /** 每一格多大 */
  step?: number;
  /** 标签换成小标题的字号：在筛选面板里和别的小标题排在一起时用 */
  heading?: boolean;
  /** 禁用：变灰，不能拖。所在的容器禁用时跟着禁用，不用再传。默认不禁用 */
  disabled?: boolean;
  /** 只用来排布，例如 mt-4 */
  className?: string;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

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
  disabled: wantsDisabled,
  className,
  testID,
  ...rest
}: SliderProps<Value>) {
  const disabled = useDisabled(wantsDisabled);
  // 单值和范围只有这三项的类型不同，里面不分开写，按 value 的形状区分
  const { value, onValueChange, formatValue } = rest as Pick<
    SliderProps<number | SliderRange>,
    "value" | "onValueChange" | "formatValue"
  >;
  const values = typeof value === "number" ? [value] : value;
  const count = values.length;
  const text = formatValue ? formatValue(value) : values.join("–");
  const slider = useSlider({
    motion,
    value,
    onValueChange,
    min,
    max,
    step,
    knob: KNOB,
    disabled,
  });
  const { pressed, ratios } = slider;

  return (
    <View testID={testID} className={className}>
      <View className="flex-row justify-between gap-3">
        <Text
          className={cx(
            "shrink",
            heading ? "text-soft-lg font-soft-semibold" : "text-soft-md font-soft-medium",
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
      <GestureDetector gesture={slider.gesture}>
        <View {...slider.track} className="h-11">
          {/* 轨道被圆钮分成几段，靠圆钮的一头也是圆的 */}
          {Array.from({ length: count + 1 }, (_, index) => (
            <Lane key={index} sides={slider.lane(index)}>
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
          {ratios.map((ratio, index) => (
            <Lane key={index} sides={slider.lane(index)}>
              <Knob ratio={ratio} pressed={pressed} disabled={disabled} />
            </Lane>
          ))}
        </View>
      </GestureDetector>
    </View>
  );
}

type LaneProps = {
  /** 左右各让出多少，给圆钮留位置 */
  sides: {
    /** 左边让出多少 */
    left: number;
    /** 右边让出多少 */
    right: number;
  };
  /** 放在这一段距离里的东西 */
  children: ReactNode;
};

/** 能走的距离：轨道去掉所有圆钮的位置 */
function Lane({ sides, children }: LaneProps) {
  return (
    <View pointerEvents="box-none" className="absolute inset-y-0 justify-center" style={sides}>
      {children}
    </View>
  );
}

type SegmentProps = {
  /** 左边那个圆钮走到了哪里，从 0 到 1。不传就从最左边开始 */
  from?: SharedValue<number>;
  /** 右边那个圆钮走到了哪里，从 0 到 1。不传就到最右边 */
  to?: SharedValue<number>;
  /** 这一段的颜色 */
  className: string;
};

/** 一段轨道。from、to 是两头的圆钮，没有圆钮的一头到底 */
function Segment({ from, to, className }: SegmentProps) {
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

type KnobProps = {
  /** 圆钮走到了哪里，从 0 到 1 */
  ratio: SharedValue<number>;
  /** 手指是不是按着，按着时换成按下的样子 */
  pressed: boolean;
  /** 禁用的样子 */
  disabled: boolean;
};

function Knob({ ratio, pressed, disabled }: KnobProps) {
  const place = useAnimatedStyle(() => ({ left: `${ratio.get() * 100}%` }));
  return (
    <Animated.View style={[{ position: "absolute", width: KNOB, height: KNOB }, place]}>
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
