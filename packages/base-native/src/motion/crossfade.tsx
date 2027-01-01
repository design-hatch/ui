import { type ReactNode, useEffect, useState } from "react";
import { StyleSheet } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import type { Motion } from "./motion";
import { presenceTiming } from "./internal/presence-timing";

export type CrossfadeProps = {
  /** 这次显示的是哪一份内容。变了就放动画换掉；没变时只更新内容，不放动画 */
  id: string | number;
  /** 所在组件库的那一份动效：新的用 normal 淡入，旧的用 fast 淡出 */
  motion: Motion;
  /** 当前的内容。旧的内容由它自己留着，淡出完才卸载 */
  children: ReactNode;
};

/**
 * 原位换内容：旧的淡出，新的同时淡入。占多大由新的决定，旧的不占位置，保持原来的宽度，在正中间淡出：
 * 容器按内容定宽时，长字换成短字，旧的那份不会被挤得折行，但会比容器宽，不想露出来就在容器上裁切。
 * 例如按钮从“报名”换成转圈加“正在报名”。第一次出现不放动画。
 * 它自己不带容器：旧的那份按最近的父级居中，所以要放在只装它的容器里，例如按钮的内容区
 */
export function Crossfade({ id, motion, children }: CrossfadeProps) {
  const [shown, setShown] = useState<{
    key: number;
    id: string | number;
    children: ReactNode;
    old?: { key: number; children: ReactNode };
  }>({ key: 0, id, children });
  if (children !== shown.children) {
    const { key, old } = shown;
    setShown(
      id === shown.id
        ? { key, id, children, old }
        : { key: key + 1, id, children, old: { key, children: shown.children } },
    );
  }
  const clear = () => setShown(({ old: _, ...rest }) => rest);

  return (
    <>
      {shown.old && (
        <Layer key={shown.old.key} motion={motion} phase="leave" onGone={clear}>
          {shown.old.children}
        </Layer>
      )}
      <Layer key={shown.key} motion={motion} phase={shown.key > 0 ? "enter" : "static"}>
        {shown.children}
      </Layer>
    </>
  );
}

type LayerProps = {
  /** 所在组件库的那一份动效 */
  motion: Motion;
  /** 这一份内容 */
  children: ReactNode;
} & (
  | {
      /**
       * 怎么出现：
       * - `static`：直接出现，第一次显示的那一份用
       * - `enter`：淡入
       */
      phase: "static" | "enter";
      /** 只有离开时才有 */
      onGone?: never;
    }
  | {
      /** 淡出离开：不占位置，在正中间 */
      phase: "leave";
      /** 淡出完调用，由外面把它卸载 */
      onGone: () => void;
    }
);

function Layer({ motion, phase, onGone, children }: LayerProps) {
  const leaving = phase === "leave";
  const progress = useSharedValue(phase === "enter" ? 0 : 1);
  // 还在显示时量好的宽度，离开时用。离开以后不再量，那时的宽度是下面写死的
  const [width, setWidth] = useState<number>();
  const fade = useAnimatedStyle(() => ({ opacity: progress.get() }));
  useEffect(() => {
    if (phase === "leave") {
      progress.set(
        withTiming(0, presenceTiming(motion, "normal", false), (finished) => {
          if (finished && onGone) scheduleOnRN(onGone);
        }),
      );
    } else if (phase === "enter") {
      progress.set(withTiming(1, presenceTiming(motion, "normal", true)));
    }
    // onGone 和 motion 每次渲染都可能是新的，不能让它们把动画从头再放一遍
  }, [phase, progress]);
  return (
    <Animated.View
      onLayout={leaving ? undefined : ({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      style={[
        leaving && styles.leaving,
        leaving &&
          width !== undefined && { left: "50%", right: "auto", width, marginLeft: -width / 2 },
        fade,
      ]}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // 不占位置，在正中间淡出。还没量到宽度时铺满父级
  leaving: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, justifyContent: "center" },
});
