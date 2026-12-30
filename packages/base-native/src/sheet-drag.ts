import { useContext } from "react";
import { type LayoutChangeEvent, useWindowDimensions, type ViewStyle } from "react-native";
import { type PanGesture, usePanGesture } from "react-native-gesture-handler";
import {
  type AnimatedStyle,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import type { Motion } from "./motion";
import { OverlayOpen } from "./overlay-open";
import { isSideways, outward, type SheetEdge, shouldClose } from "./sheet-release";

export type { SheetEdge } from "./sheet-release";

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

/** 手指移动超过这么多才算拖动，不到的留给点按 */
const SLOP = 10;

/**
 * 从屏幕边缘滑入的面板怎么跟手、松手以后去哪。写在 Overlay 的 children 里面：
 * 使用方有没有真的关掉，要问所在的浮层
 */
export function useSheetDrag({
  motion,
  progress,
  onClose,
  edge = "bottom",
  enabled = true,
}: SheetDragOptions): SheetDrag {
  const stillOpen = useContext(OverlayOpen);
  const window = useWindowDimensions();
  const sideways = isSideways(edge);
  // 量出大小之前当作一整屏，先停在屏幕外面
  const size = useSharedValue(sideways ? window.width : window.height);
  const dragged = useSharedValue(0);
  // 只取 move：整个 motion 带进 worklet 的话，里面的 hook 也会被带过去
  const { move } = motion;

  const release = () => {
    onClose();
    // 使用方可能先问一句“要离开吗”而没有关掉，这时回到原位
    requestAnimationFrame(() => {
      if (stillOpen()) dragged.set(move(0));
    });
  };
  const gesture = usePanGesture({
    enabled,
    // 左右滑的面板，上下滑留给里面的列表。这里不能用展开的写法：Worklets 的 Babel 插件不认，一打包就报错
    activeOffsetX: sideways ? [-SLOP, SLOP] : undefined,
    activeOffsetY: sideways ? undefined : [-SLOP, SLOP],
    failOffsetY: sideways ? [-SLOP, SLOP] : undefined,
    onUpdate: (event) => {
      "worklet";
      dragged.set(Math.max(0, outward(edge, event.translationX, event.translationY)));
    },
    onDeactivate: (event) => {
      "worklet";
      const close = shouldClose({
        distance: outward(edge, event.translationX, event.translationY),
        velocity: outward(edge, event.velocityX, event.velocityY),
        size: size.get(),
      });
      if (close) scheduleOnRN(release);
      else dragged.set(move(0));
    },
  });

  const style = useAnimatedStyle(() => {
    const out = (1 - progress.get()) * size.get() + dragged.get();
    const offset = outward(edge, out, out);
    return { transform: [sideways ? { translateX: offset } : { translateY: offset }] };
  });
  const onLayout = ({ nativeEvent: { layout } }: LayoutChangeEvent) => {
    size.set(sideways ? layout.width : layout.height);
  };

  return { gesture, onLayout, style, dragged };
}
