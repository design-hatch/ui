import { useEffect, useState } from "react";
import {
  BackHandler,
  type LayoutChangeEvent,
  useWindowDimensions,
  type ViewProps,
  type ViewStyle,
} from "react-native";
import { type AnimatedStyle, useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import type { Motion } from "../motion/motion";

export type DropdownOptions = {
  /** 所在组件库的那一份动效 */
  motion: Motion;
  visible: boolean;
  /** 点遮罩、按 Android 返回键和读屏的返回手势都会调用 */
  onClose: () => void;
  /** 面板最高占屏幕几分之几，由这一套的设计定 */
  tallest: number;
};

export type Dropdown = {
  /** 要不要渲染：收起的动画放完才变成 false */
  mounted: boolean;
  /** 展开到铺满内容区的那一层 View 上。只盖住内容区，上面的筛选条照样点得到 */
  root: Pick<
    ViewProps,
    "accessibilityViewIsModal" | "onAccessibilityEscape" | "onLayout" | "pointerEvents"
  >;
  /** 遮罩的淡入淡出，写在 Animated.View 上。遮罩用 Pressable 画，点了调用 onClose，读屏不念 */
  fade: AnimatedStyle<ViewStyle>;
  /** 面板的展开，写在 Animated.View 上，里面那一层把超出的裁掉 */
  expand: AnimatedStyle<ViewStyle>;
  /** 面板里的内容：onLayout 量它有多高，它一开始就按完整的高度排好，要用绝对定位 */
  content: { onLayout: (event: LayoutChangeEvent) => void; maxHeight: number };
};

/** 从一条栏的下沿往下展开的面板，不盖住那条栏，所以不用 Overlay。规格见 docs/mobile/behavior.md */
export function useDropdown({ motion, visible, onClose, tallest }: DropdownOptions): Dropdown {
  const { height: screen } = useWindowDimensions();
  const [area, setArea] = useState(screen);
  const { mounted, progress } = motion.usePresence(visible);
  const { move } = motion;

  useEffect(() => {
    if (!visible) return;
    const back = BackHandler.addEventListener("hardwareBackPress", () => {
      onClose();
      return true;
    });
    return () => back.remove();
  }, [visible, onClose]);

  const height = useSharedValue(0);
  const fade = useAnimatedStyle(() => ({ opacity: progress.get() }));
  const expand = useAnimatedStyle(() => ({ height: progress.get() * height.get() }));

  return {
    mounted,
    root: {
      // 收起时不再响应，免得点两次
      pointerEvents: visible ? "auto" : "none",
      // 下面的内容读屏先不念；上面那条栏在外面，照样能选。只对 iOS 有用，Android 由页面自己藏
      accessibilityViewIsModal: true,
      onAccessibilityEscape: onClose,
      onLayout: ({ nativeEvent }) => setArea(nativeEvent.layout.height),
    },
    fade,
    expand,
    content: {
      onLayout: ({ nativeEvent: { layout } }) => {
        height.set(progress.get() === 0 ? layout.height : move(layout.height));
      },
      maxHeight: Math.min(screen * tallest, area),
    },
  };
}
