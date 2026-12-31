import type { ReactNode } from "react";
import { View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated, { type SharedValue } from "react-native-reanimated";
import type { Motion } from "@ui/base-native/motion";
import { useSheetDrag } from "@ui/base-native/sheet-drag";
import { useSheetList } from "@ui/base-native/sheet-list";

// 用法示例，只做类型检查，不打进包。写在 Overlay 的 children 里面。

type MenuProps = {
  motion: Motion;
  progress: SharedValue<number>;
  onClose: () => void;
  header: ReactNode;
  children: ReactNode;
};

/** 整块都能往下拖着关，选项很多时在里面滚动 */
export function Menu({ motion, progress, onClose, header, children }: MenuProps) {
  const list = useSheetList();
  const drag = useSheetDrag({ motion, progress, onClose, list });
  return (
    <Animated.View onLayout={drag.onLayout} style={drag.style}>
      <GestureDetector gesture={drag.gesture}>
        <View collapsable={false} style={{ flexShrink: 1 }}>
          {header}
          <GestureDetector gesture={list.gesture}>
            <Animated.ScrollView {...list.scroll} style={{ flexGrow: 0, flexShrink: 1 }}>
              {children}
            </Animated.ScrollView>
          </GestureDetector>
        </View>
      </GestureDetector>
    </Animated.View>
  );
}
