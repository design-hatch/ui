import type { ReactNode } from "react";
import Animated, { Easing, useAnimatedStyle } from "react-native-reanimated";
import { createMotion, useKept } from "@ui/base-native/motion";

// 用法示例，只做类型检查，不打进包。组件库在自己的 motion.ts 里写一次，数值来自设计变量。

const motion = createMotion({
  duration: { fast: 100, normal: 200, slow: 300 },
  easing: {
    standard: Easing.bezier(0.2, 0, 0, 1),
    enter: Easing.bezier(0, 0, 0, 1),
    exit: Easing.bezier(0.3, 0, 1, 1),
  },
});
const { useMovingValue, usePresence } = motion;

/** 原地变化：开关的圆钮滑到另一头 */
export function Knob({ on }: { on: boolean }) {
  const x = useMovingValue(on ? 20 : 0);
  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));

  return <Animated.View style={slide} />;
}

/** 出现和离开：离开的动画放完才卸载，这期间还显示关闭前的内容 */
export function Hint({ visible, children }: { visible: boolean; children: ReactNode }) {
  const { mounted, progress } = usePresence(visible);
  const content = useKept(visible, children);
  const fade = useAnimatedStyle(() => ({ opacity: progress.get() }));

  return mounted && <Animated.View style={fade}>{content}</Animated.View>;
}
