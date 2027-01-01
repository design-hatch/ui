import type { ReactNode } from "react";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { useKept } from "@ui/base-native/kept";
import type { Motion } from "@ui/base-native/motion";

export type SwapLayerProps = {
  /** 动效 */
  motion: Motion;
  /** 现在是不是该显示这一个。同一个父级里同时只有一个是真的 */
  visible: boolean;
  /** 这一块的内容 */
  children: ReactNode;
};

/**
 * 原位换成另一块，例如批量选择的操作换成“确认删除”：几块各包一层，放在同一个只装它们的父级里。
 * 出现的淡入、占位置；离开的淡出、不占位置，贴着父级的底边，也不能再点。
 * 都占位置的话换的那一下会叠成两倍高。没有显示的那一个不渲染
 */
export function SwapLayer({ motion, visible, children }: SwapLayerProps) {
  const { mounted, progress } = motion.usePresence(visible);
  const content = useKept(visible, children);
  const fade = useAnimatedStyle(() => ({ opacity: progress.get() }));
  if (!mounted) return null;
  return (
    <Animated.View
      pointerEvents={visible ? "auto" : "none"}
      style={[!visible && { position: "absolute", left: 0, right: 0, bottom: 0 }, fade]}
    >
      {content}
    </Animated.View>
  );
}
