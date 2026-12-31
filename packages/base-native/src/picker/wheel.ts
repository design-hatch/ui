import { useEffect, useMemo, useRef, useState } from "react";
import type { AccessibilityActionEvent, ViewProps, ViewStyle } from "react-native";
import { type PanGesture, usePanGesture } from "react-native-gesture-handler";
import {
  type AnimatedStyle,
  cancelAnimation,
  interpolate,
  ReduceMotion,
  type SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import type { Motion } from "../motion/motion";
import { clamp, resist } from "../internal/range";
import {
  itemAt,
  rowOffsets,
  rowUnder,
  SLOTS,
  wheelHeight,
  wheelLanding,
  type WheelRows,
  wheelSpin,
} from "./internal/wheel-math";

export type { WheelRows } from "./internal/wheel-math";

export type WheelOptions = {
  /** 所在组件库的那一份动效：点一行、从外面换值时用它的 move */
  motion: Motion;
  /** 每一行画多高，写成模块里的常量。手指走过旁边一行的高度，就滚过一项 */
  rows: WheelRows;
  /** 读屏念的名称，例如“小时” */
  label: string;
  items: readonly string[];
  /** 选中第几项 */
  index: number;
  /** 松手就调用，不等滚轮停下：这时已经知道会停在哪一项 */
  onChange: (index: number) => void;
  /** 用手滚过一项时调用，组件库在这里震一下。从外面换值引起的不算 */
  onTick?: () => void;
  /** 读屏接在内容后面念的单位，例如“时” */
  unit?: string;
};

export type WheelSlot = {
  /** 用作 key，也传给 useWheelRow。一共 15 行，循环着用 */
  slot: number;
  /** 前后没有内容时是 undefined */
  text: string | undefined;
  /** 离中间几行 */
  away: number;
};

export type WheelState = {
  gesture: PanGesture;
  /** 展开到手势里面的那个 View 上。高度写 height */
  wheel: ViewProps;
  height: number;
  slots: readonly WheelSlot[];
  /** 滚到了第几项，停下来是整数。传给 useWheelRow */
  position: SharedValue<number>;
};

/** 接着手指的速度滑到 to，慢慢停下 */
function spin(
  from: number,
  to: number,
  speed: number,
  rowHeight: number,
  move: Motion["move"],
): number {
  "worklet";
  const timing = wheelSpin(to - from, speed, rowHeight);
  if (!timing) return move(to);
  const { friction, seconds } = timing;
  const end = 1 - Math.exp(-friction * seconds);
  return withTiming(to, {
    duration: seconds * 1000,
    easing: (time) => {
      "worklet";
      return (1 - Math.exp(-friction * seconds * time)) / end;
    },
    // 接着手指的动作，和系统的滚动一样，不跟随“减弱动态效果”
    reduceMotion: ReduceMotion.Never,
  });
}

/** 滚轮的一列怎么滚、停在哪、读屏怎么调。规格见 docs/mobile/behavior.md */
export function useWheel({
  motion,
  rows,
  label,
  items,
  index,
  onChange,
  onTick,
  unit = "",
}: WheelOptions): WheelState {
  const { move } = motion;
  const last = items.length - 1;
  const height = wheelHeight(rows);
  const rowHeight = rows[1];
  const position = useSharedValue(index);
  /** 离中间最近的一项 */
  const [center, setCenter] = useState(index);

  // 使用方换了值，或者没有采用刚滚到的，都回到它给的那一项
  const target = useRef(index);
  const [releases, setReleases] = useState(0);
  const touched = useSharedValue(false);
  useEffect(() => {
    if (target.current === index) return;
    target.current = index;
    touched.set(false);
    position.set(move(index));
  }, [index, releases, position, touched, move]);
  const choose = (next: number) => {
    target.current = next;
    setReleases((count) => count + 1);
    if (next !== index) onChange(next);
  };

  const pass = (next: number, byHand: boolean) => {
    setCenter(next);
    if (byHand) onTick?.();
  };
  useAnimatedReaction(
    () => clamp(Math.round(position.get()), 0, last),
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(pass, now, touched.get());
    },
  );

  /** 按下时滚到了哪里、手指在哪一行上 */
  const grabbed = useSharedValue(0);
  const row = useSharedValue(0);
  const travel = useSharedValue(0);
  const speed = useSharedValue(0);
  const gesture = usePanGesture({
    // 一按下就算，正在滚的马上停住
    minDistance: 0,
    onBegin: (event) => {
      "worklet";
      cancelAnimation(position);
      touched.set(true);
      grabbed.set(position.get());
      row.set(rowUnder(event.y - height / 2, rows));
      travel.set(0);
      speed.set(0);
    },
    onUpdate: (event) => {
      "worklet";
      travel.set(Math.max(travel.get(), Math.abs(event.translationY)));
      position.set(resist(grabbed.get() - event.translationY / rowHeight, 0, last));
    },
    onDeactivate: (event) => {
      "worklet";
      speed.set(-event.velocityY / rowHeight);
    },
    onFinalize: () => {
      "worklet";
      const from = position.get();
      const { to, tapped } = wheelLanding({
        grabbed: grabbed.get(),
        travel: travel.get(),
        row: row.get(),
        position: from,
        speed: speed.get(),
        last,
      });
      position.set(tapped ? move(to) : spin(from, to, speed.get(), rowHeight, move));
      scheduleOnRN(choose, to);
    },
  });

  // 读屏上下轻扫，一次换一项
  const step = ({ nativeEvent }: AccessibilityActionEvent) => {
    const next = index + (nativeEvent.actionName === "increment" ? 1 : -1);
    if (next >= 0 && next <= last) onChange(next);
  };

  return {
    gesture,
    wheel: {
      collapsable: false,
      accessible: true,
      accessibilityRole: "adjustable",
      accessibilityLabel: label,
      // “09”念成“9”
      accessibilityValue: { text: `${items[index]?.replace(/^0(?=\d)/, "") ?? ""}${unit}` },
      accessibilityActions: [{ name: "increment" }, { name: "decrement" }],
      onAccessibilityAction: step,
    },
    height,
    slots: Array.from({ length: SLOTS }, (_, slot) => {
      const item = itemAt(slot, center);
      return { slot, text: items[item], away: Math.abs(item - center) };
    }),
    position,
  };
}

/** 离中间 0、1、2、3 行时各是多少，中间的按距离过渡。第 3 行已经在外面 */
export type ByDistance = readonly [number, number, number, number];

const STOPS = [0, 1, 2, 3];

export type WheelRowOptions = {
  slot: number;
  position: SharedValue<number>;
  /** 和 useWheel 用同一份 */
  rows: WheelRows;
  /** 这一行自己多高，居中用 */
  height: number;
  /** 缩小到几倍、多透明，写成模块里的常量 */
  scales: ByDistance;
  opacities: ByDistance;
};

export type WheelRowState = {
  /** 写在这一行的 Animated.View 上 */
  row: [ViewStyle, AnimatedStyle<ViewStyle>];
  /** 是不是选中的那一行，跨过选中行的边时从 0 变到 1 */
  chosen: SharedValue<number>;
};

/** 滚轮里的一行画在哪。不等 React 换样式：滚得快时会慢半拍，所以选中的样子也按 chosen 切换 */
export function useWheelRow({
  slot,
  position,
  rows,
  height,
  scales,
  opacities,
}: WheelRowOptions): WheelRowState {
  const offsets = useMemo(() => rowOffsets(rows), [rows]);
  const place = useAnimatedStyle(() => {
    const distance = itemAt(slot, position.get()) - position.get();
    const away = Math.abs(distance);
    return {
      opacity: interpolate(away, STOPS, opacities, "clamp"),
      transform: [
        { translateY: Math.sign(distance) * interpolate(away, STOPS, offsets, "clamp") },
        { scale: interpolate(away, STOPS, scales, "clamp") },
      ],
    };
  });
  const chosen = useDerivedValue(() => {
    const away = Math.abs(itemAt(slot, position.get()) - position.get());
    return interpolate(away, [0.45, 0.55], [1, 0], "clamp");
  });
  const top = (wheelHeight(rows) - height) / 2;
  return { row: [{ position: "absolute", left: 0, right: 0, top, height }, place], chosen };
}
