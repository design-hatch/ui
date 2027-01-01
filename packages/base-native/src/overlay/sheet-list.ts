import type { ComponentRef } from "react";
import type { ScrollView, ScrollViewProps } from "react-native";
import { type NativeGesture, useNativeGesture } from "react-native-gesture-handler";
import {
  type AnimatedRef,
  scrollTo,
  type SharedValue,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useSharedValue,
} from "react-native-reanimated";

export type SheetList = {
  /** 列表自己的滚动手势，用 GestureDetector 接在滚动区上。一个手势只能接一处 */
  gesture: NativeGesture;
  /** 展开到 Reanimated 的 Animated.ScrollView 上，普通的 ScrollView 接不了 */
  scroll: Pick<ScrollViewProps, "bounces" | "overScrollMode"> & {
    /** 滚动区的引用，拖面板时用它把列表按在原处 */
    ref: AnimatedRef<ComponentRef<typeof ScrollView>>;
    /** 记下列表滚到了哪里 */
    onScroll: ReturnType<typeof useAnimatedScrollHandler>;
  };
  /** 列表滚过了多少。给 useSheetDrag 用 */
  offset: SharedValue<number>;
  /** 手指是不是按在列表上。给 useSheetDrag 用 */
  touching: SharedValue<boolean>;
  /** 面板被拖出了多远。由 useSheetDrag 写，列表靠它知道现在该不该滚 */
  dragged: SharedValue<number>;
};

/**
 * 能拖着关的面板里面的滚动列表。返回值传给 useSheetDrag 的 list，再把 gesture 和 scroll 接到滚动区上。
 * 内容不到一屏、滚不动时也照样用，整块就都能拖。规格见 docs/mobile/behavior.md
 */
export function useSheetList(): SheetList {
  const ref = useAnimatedRef<ComponentRef<typeof ScrollView>>();
  const offset = useSharedValue(0);
  const touching = useSharedValue(false);
  const dragged = useSharedValue(0);
  const gesture = useNativeGesture({
    disallowInterruption: true,
    shouldCancelWhenOutside: false,
    onBegin: () => {
      "worklet";
      touching.set(true);
    },
    onFinalize: () => {
      "worklet";
      touching.set(false);
    },
  });
  const onScroll = useAnimatedScrollHandler((event) => {
    const { y } = event.contentOffset;
    if (dragged.get() <= 0) offset.set(y);
    // 面板拖出来了，列表停在原处不滚。手指又往上推时，先把面板推回去
    else if (y !== offset.get()) scrollTo(ref, 0, offset.get(), false);
  });
  return {
    gesture,
    scroll: { ref, onScroll, bounces: false, overScrollMode: "never" },
    offset,
    touching,
    dragged,
  };
}
