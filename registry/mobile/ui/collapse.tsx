import { type ReactNode, useState } from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { usePresence } from "@/components/ui/motion";

/** 向下展开、向上收起，下面的内容跟着让位。横幅、折叠面板用它。一开始就展开的直接显示，不放动画 */
export function Collapse({ visible, children }: { visible: boolean; children: ReactNode }) {
  const [still, setStill] = useState(visible);
  if (still && !visible) setStill(false);
  const { mounted, progress } = usePresence(visible);
  const height = useSharedValue(0);
  const grow = useAnimatedStyle(() => ({ height: progress.get() * height.get() }));
  if (!mounted) return null;

  return (
    <Animated.View style={still ? undefined : [{ overflow: "hidden" }, grow]}>
      {/* 收起时内容保持原来的高度，靠外面这层裁掉 */}
      <View
        onLayout={(event) => height.set(event.nativeEvent.layout.height)}
        className={still ? undefined : "absolute inset-x-0 top-0"}
      >
        {children}
      </View>
    </Animated.View>
  );
}
