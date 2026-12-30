import type { LayoutChangeEvent, ViewStyle } from "react-native";
import type { PanGesture } from "react-native-gesture-handler";
import type { AnimatedStyle, SharedValue } from "react-native-reanimated";
import type { Motion } from "./motion";

// 这里现在只有类型。阶段 3 的 3A 在本文件里实现 useSheetDrag，规格见 docs/mobile/behavior.md。

/** 面板贴着屏幕的哪条边，也就是从哪条边滑入、往哪条边拖是关闭 */
export type SheetEdge = "bottom" | "top" | "left" | "right";

export type SheetDragOptions = {
  /** 所在组件库的那一份动效：松手后没关掉时用它的 move 归位 */
  motion: Motion;
  /** Overlay 给的 progress：0 时面板整个在屏幕外，1 时停在原位 */
  progress: SharedValue<number>;
  /**
   * 拖得够远或甩得够快、松手时调用，和点遮罩是同一件事。
   * 使用方可以不关，例如先问一句“要离开吗”：下一帧浮层还开着，面板就回到原位
   */
  onClose: () => void;
  /** 默认 bottom，底部弹层；侧边抽屉用 left */
  edge?: SheetEdge;
  /** 不能拖时关掉，例如必须选一个按钮才能走，或者内容正在自己滚动。默认 true */
  enabled?: boolean;
};

export type SheetDrag = {
  /** 拖动的手势，用 GestureDetector 接在能拖的那一块上，可以是整个面板，也可以只是标题栏 */
  gesture: PanGesture;
  /** 写在面板的 Animated.View 上，量面板有多大。量出来之前当作一整屏，面板先停在屏幕外 */
  onLayout: (event: LayoutChangeEvent) => void;
  /** 写进同一个 Animated.View 的 style：出现和离开的滑动，加上跟着手指的位移 */
  style: AnimatedStyle<ViewStyle>;
  /** 手指把面板往外拖了多远，不小于 0，停在原位是 0。别的东西要跟着动时读它，例如拖动时遮罩变淡 */
  dragged: SharedValue<number>;
};

/** 3A 实现的 useSheetDrag 是这个类型，要写在 Overlay 的 children 里面；实现以后删掉这一行 */
export type UseSheetDrag = (options: SheetDragOptions) => SheetDrag;
