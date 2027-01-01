import { type ReactNode, useEffect, useState } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import type { Motion } from "../motion/motion";
import { Outer, useOverlayScope } from "../overlay/internal/overlay-scope";
import { presenceTiming } from "../motion/internal/presence-timing";
import { sceneDirection } from "./internal/scene-direction";

export type TabScenesProps<Value extends string> = {
  /** 所在组件库的那一份动效 */
  motion: Motion;
  /** 各页的顺序，和标签栏一致，用来判断新页面从哪边进来 */
  values: readonly Value[];
  /** 现在显示哪一页。改了就换过去 */
  value: Value;
  /** 新页面从多远移进来，由组件库的设计定 */
  enterFrom: number;
  /** 旧页面让开多远 */
  leaveTo: number;
  /** 画出一页，参数是这一页的值。打开过的页面会一直留着 */
  children: (value: Value) => ReactNode;
};

/**
 * 几页之间怎么换。打开过的页面一直留着，只是不画，里面开着的浮层先收起来。几页都铺满父级，父级由组件库写。
 * 规格见 docs/mobile/behavior.md
 */
export function TabScenes<Value extends string>({
  motion,
  values,
  value,
  enterFrom,
  leaveTo,
  children,
}: TabScenesProps<Value>) {
  const [opened, setOpened] = useState<readonly Value[]>([value]);
  if (!opened.includes(value)) setOpened([...opened, value]);
  // 一开始就在的那一页直接显示，换过一次以后才有过渡
  const [shown, setShown] = useState({ value, direction: 0, moved: false });
  if (shown.value !== value) {
    setShown({ value, direction: sceneDirection(values, shown.value, value), moved: true });
  }
  return values
    .filter((page) => opened.includes(page))
    .map((page) => (
      <Scene
        key={page}
        motion={motion}
        active={page === value}
        from={shown.direction * enterFrom}
        to={-shown.direction * leaveTo}
        animated={shown.moved}
      >
        {children(page)}
      </Scene>
    ));
}

type SceneProps = {
  /** 所在组件库的那一份动效 */
  motion: Motion;
  /** 是不是现在显示的那一页 */
  active: boolean;
  /** 出现时从哪里移进来 */
  from: number;
  /** 离开时移到哪里 */
  to: number;
  /** 要不要放动画。第一次显示、不用移动时不放 */
  animated: boolean;
  /** 这一页的内容 */
  children: ReactNode;
};

function Scene({ motion, active, from, to, animated, children }: SceneProps) {
  // 减弱动态效果时只淡入淡出，不移动
  const still = useReducedMotion();
  const opacity = useSharedValue(active && !animated ? 1 : 0);
  const shift = useSharedValue(0);
  // 淡出放完才收起来；收起来的页面还留着，只是不画
  const [hidden, setHidden] = useState(!active);
  if (active && hidden) setHidden(false);
  const { scope, busy } = useOverlayScope(active);

  useEffect(() => {
    if (!animated) return;
    const timing = presenceTiming(motion, "normal", active);
    // 透明度不跟随“减弱动态效果”：那时也要淡入淡出
    const fade = { ...timing, reduceMotion: ReduceMotion.Never };
    if (active) {
      shift.set(still ? 0 : from);
      shift.set(withTiming(0, timing));
      opacity.set(withTiming(1, fade));
    } else {
      if (!still) shift.set(withTiming(to, timing));
      opacity.set(
        withTiming(0, fade, (finished) => {
          if (finished) scheduleOnRN(setHidden, true);
        }),
      );
    }
  }, [active, animated, motion, from, to, still, opacity, shift]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [{ translateX: shift.get() }],
  }));
  return (
    <Animated.View
      pointerEvents={active ? "auto" : "none"}
      // 不写 zIndex：外层的 View 会被原生合并掉，页面会跑到标签栏上面
      style={[StyleSheet.absoluteFill, { display: hidden && !busy ? "none" : "flex" }, style]}
    >
      <Outer value={scope}>{children}</Outer>
    </Animated.View>
  );
}
