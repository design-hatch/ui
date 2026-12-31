import type { ReactNode } from "react";
import { View } from "react-native";
import Animated, { type SharedValue } from "react-native-reanimated";
import type { Motion } from "@ui/base-native/motion";
import { useSheetDrag } from "@ui/base-native/sheet-drag";
import { type SheetInsets, useSheetFrame } from "@ui/base-native/sheet-frame";

// 用法示例，只做类型检查，不打进包。写在 Overlay 的 children 里面。

type PanelProps = {
  motion: Motion;
  progress: SharedValue<number>;
  /** 组件库用 useSafeAreaInsets 读到的 */
  insets: SheetInsets & { bottom: number };
  onClose: () => void;
  children: ReactNode;
};

/** 第一套：没有描边，往下多铺的单独一层，贴在面板下面 */
export function SoftPanel({ motion, progress, insets, onClose, children }: PanelProps) {
  const frame = useSheetFrame({ insets, widest: 560 });
  const drag = useSheetDrag({ motion, progress, onClose });
  return (
    <View {...frame.container}>
      <Animated.View onLayout={drag.onLayout} style={[frame.slide, drag.style]}>
        <View style={{ position: "absolute", top: "100%", width: "100%", height: frame.below }} />
        <View style={[{ flexShrink: 1, paddingBottom: insets.bottom }, frame.panel]}>
          {children}
        </View>
      </Animated.View>
    </View>
  );
}

/** 第二套：有描边，面板自己伸到屏幕下面，左右两条线才接得上 */
export function DensePanel({ motion, progress, insets, onClose, children }: PanelProps) {
  const frame = useSheetFrame({ insets, widest: 560 });
  const drag = useSheetDrag({ motion, progress, onClose });
  return (
    <View {...frame.container}>
      <Animated.View onLayout={drag.onLayout} style={[frame.slide, drag.style]}>
        <View
          style={[
            { flexShrink: 1, borderWidth: 1, marginBottom: -frame.below },
            { paddingBottom: insets.bottom + frame.below },
            frame.panel,
          ]}
        >
          {children}
        </View>
      </Animated.View>
    </View>
  );
}
