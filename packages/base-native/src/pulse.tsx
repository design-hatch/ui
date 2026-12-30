import type { ReactNode } from "react";
import { useEffect } from "react";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { wave } from "./wave";

/** 让里面的内容一直左右来回移动，验证打包用：动画整个在界面线程上，JS 卡住时也不停 */
export function Pulse({ distance, children }: { distance: number; children: ReactNode }) {
  const progress = useSharedValue(0);
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: wave(progress.get()) * distance }],
  }));
  useEffect(() => {
    progress.set(withRepeat(withTiming(1, { duration: 1600, easing: Easing.linear }), -1));
    return () => cancelAnimation(progress);
  }, [progress]);
  return <Animated.View style={style}>{children}</Animated.View>;
}
