import { type ReactNode, useEffect, useState } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  type EasingFunction,
  type EasingFunctionFactory,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

export type SwapTiming = { duration: number; easing: EasingFunction | EasingFunctionFactory };

export type SwapProps = {
  /** 变了就换内容；没变时只更新内容，不放动画 */
  id: string;
  enter: SwapTiming;
  exit: SwapTiming;
  children: ReactNode;
};

/** 原位换内容：旧的淡出，新的同时淡入，大小由新的决定。由 registry/mobile 的 Button 里的同名部分搬来 */
export function Swap({ id, enter, exit, children }: SwapProps) {
  const [shown, setShown] = useState<{
    key: number;
    id: string;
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
        <Layer key={shown.old.key} leaving onGone={clear} enter={enter} exit={exit}>
          {shown.old.children}
        </Layer>
      )}
      <Layer key={shown.key} fadeIn={shown.key > 0} enter={enter} exit={exit}>
        {shown.children}
      </Layer>
    </>
  );
}

function Layer({
  fadeIn = false,
  leaving = false,
  onGone,
  enter,
  exit,
  children,
}: {
  fadeIn?: boolean;
  leaving?: boolean;
  onGone?: () => void;
  enter: SwapTiming;
  exit: SwapTiming;
  children: ReactNode;
}) {
  const progress = useSharedValue(fadeIn ? 0 : 1);
  const fade = useAnimatedStyle(() => ({ opacity: progress.get() }));
  useEffect(() => {
    if (leaving) {
      progress.set(
        withTiming(0, exit, (finished) => {
          if (finished && onGone) scheduleOnRN(onGone);
        }),
      );
    } else if (fadeIn) {
      progress.set(withTiming(1, enter));
    }
    // onGone 和时长每次渲染都可能是新的，不能让它们把动画从头再放一遍
  }, [leaving, fadeIn, progress]);
  return <Animated.View style={[leaving && styles.leaving, fade]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  // 不占位置，在正中间淡出
  leaving: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, justifyContent: "center" },
});
