import { type ReactNode, useEffect, useState, useSyncExternalStore } from "react";
import { Keyboard, Platform } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { isKeyboardOpen } from "../input/keyboard";
import type { Motion } from "../motion/motion";
import {
  createToastQueue,
  type ToastActions,
  type ToastItem,
  toastRaise,
} from "./internal/toast-queue";

export type { ToastActions, ToastItem, ToastTask, ToastType } from "./internal/toast-queue";

// 整个应用只有一份，几套组件库混着用也只显示一条
const queue = createToastQueue();

/** 在任意页面触发轻提示。组件库原样再导出一次，应用从组件库引用 */
export const toast: ToastActions = queue.toast;

export type ToastsProps = {
  /** 所在组件库的那一份动效 */
  motion: Motion;
  /** 平时离屏幕底边多远，包括底部安全区。每个页面都停在同一处，换页时不会跳 */
  rest: number;
  /** 离屏幕左右两边多远 */
  side: number;
  /** 弹出键盘时停在键盘上面多远 */
  clear: number;
  /** 底部安全区，由组件库读好传进来 */
  bottom: number;
  /** 画出一条。progress 从 0 到 1 是出现，回到 0 是离开，怎么动由组件库写 */
  children: (item: ToastItem, progress: SharedValue<number>) => ReactNode;
};

/** 轻提示显示的地方，整个应用只放一个。规格见 docs/mobile/behavior.md */
export function Toasts({ motion, rest, side, clear, bottom, children }: ToastsProps) {
  const item = useSyncExternalStore(queue.subscribe, queue.current);
  // 离开的那条还在淡出，和新的一条叠在一起
  const [items, setItems] = useState<readonly ToastItem[]>([]);
  if (item && !items.includes(item)) setItems([...items, item]);

  const { move } = motion;
  const raise = useSharedValue(0);
  useEffect(() => {
    const shown = Keyboard.addListener("keyboardDidShow", ({ endCoordinates }) => {
      const height = isKeyboardOpen(endCoordinates) ? endCoordinates.height : 0;
      // Android 报的高度不含导航栏那一截
      const covered = Platform.OS === "ios" ? height : height + bottom;
      raise.set(move(toastRaise({ covered, rest, clear })));
    });
    const hidden = Keyboard.addListener("keyboardDidHide", () => raise.set(move(0)));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, [bottom, rest, clear, raise, move]);
  const lift = useAnimatedStyle(() => ({ transform: [{ translateY: -raise.get() }] }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[{ position: "absolute", left: side, right: side, bottom: rest, height: 0 }, lift]}
    >
      {items.map((each) => (
        <Toast
          key={each.id}
          motion={motion}
          visible={each === item}
          onGone={() => setItems((all) => all.filter((other) => other !== each))}
        >
          {(progress) => children(each, progress)}
        </Toast>
      ))}
    </Animated.View>
  );
}

type ToastProps = {
  /** 所在组件库的那一份动效 */
  motion: Motion;
  /** 是不是现在该显示的那一条，变成假就淡出 */
  visible: boolean;
  /** 淡出完调用，由外面把它卸载 */
  onGone: () => void;
  /** 画出这一条，progress 从 0 到 1 是出现，回到 0 是离开 */
  children: (progress: SharedValue<number>) => ReactNode;
};

function Toast({ motion, visible, onGone, children }: ToastProps) {
  const { mounted, progress } = motion.usePresence(visible);
  useEffect(() => {
    if (!mounted) onGone();
  });
  return children(progress);
}
