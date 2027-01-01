import { type ReactNode, useEffect } from "react";
import { View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { cx } from "../common/lib";

/** 1.5 秒明暗一次，暗下去和亮回来各一半 */
const HALF_CYCLE = 750;

export type SkeletonGroupProps = {
  /** 外框的类名，照着真实内容的排布写 */
  className?: string;
  /** 若干个 SkeletonBlock */
  children: ReactNode;
};

/**
 * 骨架屏 SkeletonGroup：整页首次加载时用，内容到了直接替换；加载失败要换成错误提示，不要一直显示。
 * 它是外框，里面的色块一起明暗：照着真实内容的排布放若干个 SkeletonBlock
 */
export function SkeletonGroup({ className, children }: SkeletonGroupProps) {
  const opacity = useSharedValue(1);
  const pulse = useAnimatedStyle(() => ({ opacity: opacity.get() }));
  useEffect(() => {
    // 从最亮开始。不先放回去的话，中途停过再开始，明暗的幅度会变小
    opacity.set(1);
    // 来回的无限循环在“减弱动态效果”打开时不会开始，停在最亮的样子
    opacity.set(
      withRepeat(withTiming(0.5, { duration: HALF_CYCLE, easing: Easing.linear }), -1, true),
    );
    return () => cancelAnimation(opacity);
  }, [opacity]);

  return (
    <View className={className}>
      <Animated.View style={pulse}>{children}</Animated.View>
    </View>
  );
}

export type SkeletonBlockProps = {
  /** 色块的大小和圆角 */
  className: string;
};

/** 骨架屏里的一个色块，大小和圆角由 className 决定，照着真实内容写，例如 h-16 w-16 rounded-soft-lg */
export function SkeletonBlock({ className }: SkeletonBlockProps) {
  return <View className={cx("max-w-full bg-soft-bg-pressed", className)} />;
}
