import { type ComponentRef, useContext } from "react";
import {
  type LayoutChangeEvent,
  type ScrollView,
  type ScrollViewProps,
  useWindowDimensions,
  type ViewStyle,
} from "react-native";
import {
  type NativeGesture,
  type PanGesture,
  useNativeGesture,
  usePanGesture,
} from "react-native-gesture-handler";
import {
  type AnimatedRef,
  type AnimatedStyle,
  scrollTo,
  type SharedValue,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { OverlayOpenContext } from "./internal/overlay-context";
import {
  isSideways,
  outward,
  type SheetEdge,
  shouldClose,
  splitPull,
} from "./internal/sheet-release";
import type { Motion } from "./motion";

export type { SheetEdge } from "./internal/sheet-release";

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
  scrollOffset: SharedValue<number>;
  /** 手指是不是按在列表上。给 useSheetDrag 用 */
  touching: SharedValue<boolean>;
  /** 面板被拖出了多远。由 useSheetDrag 写，列表靠它知道现在该不该滚 */
  dragOffset: SharedValue<number>;
};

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
  /** 面板贴着屏幕的哪条边，默认 bottom */
  edge?: SheetEdge;
  /** 不能拖时关掉，例如必须选一个按钮才能走。默认 true */
  enabled?: boolean;
  /**
   * 能拖的那一块里面有会滚动的列表时，把 useSheetList 的返回值传进来：列表滚到顶以后再往下拖，才拖动面板。
   * 只用在贴底边的面板上。没有列表、或者列表不在能拖的那一块里面，都不用传
   */
  list?: SheetList;
};

export type SheetDrag = {
  /** 拖动的手势，用 GestureDetector 接在能拖的那一块上，可以是整个面板，也可以只是标题栏 */
  gesture: PanGesture;
  /** 写在面板的 Animated.View 上，量面板有多大。量出来之前当作一整屏，面板先停在屏幕外 */
  onLayout: (event: LayoutChangeEvent) => void;
  /** 写进同一个 Animated.View 的 style：出现和离开的滑动，加上跟着手指的位移 */
  style: AnimatedStyle<ViewStyle>;
  /** 手指把面板往外拖了多远，不小于 0，停在原位是 0。别的东西要跟着动时读它，例如拖动时遮罩变淡 */
  dragOffset: SharedValue<number>;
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
  list,
}: SheetDragOptions): SheetDrag {
  const stillOpen = useContext(OverlayOpenContext);
  const window = useWindowDimensions();
  const sideways = isSideways(edge);

  // 量出大小之前当作一整屏，先停在屏幕外面
  const size = useSharedValue(sideways ? window.width : window.height);
  const ownDragOffset = useSharedValue(0);

  // 列表也要知道面板拖出来没有，有列表时两边用同一个
  const dragOffset = list ? list.dragOffset : ownDragOffset;

  /** 这一次拖动里，手指走过的有多少归了列表 */
  const taken = useSharedValue(0);

  /** 这一次拖动里，面板被拖出了多远。不直接读 dragOffset：上一次松手后还在归位时，它不是 0 */
  const pulled = useSharedValue(0);

  /** 这一次拖动里，列表滚过没有 */
  const scrolled = useSharedValue(false);

  const touching = list?.touching;
  const scrollOffset = list?.scrollOffset;

  // 只取 move：整个 motion 带进 worklet 的话，里面的 hook 也会被带过去
  const { move } = motion;

  const release = () => {
    onClose();
    // 使用方可能先问一句“要离开吗”而没有关掉，这时回到原位
    requestAnimationFrame(() => {
      if (stillOpen()) dragOffset.set(move(0));
    });
  };

  const gesture = usePanGesture({
    enabled,
    // 左右滑的面板，上下滑留给里面的列表。这里不能用展开的写法：Worklets 的 Babel 插件不认，一打包就报错
    activeOffsetX: sideways ? [-SLOP, SLOP] : undefined,
    activeOffsetY: sideways ? undefined : [-SLOP, SLOP],
    failOffsetY: sideways ? [-SLOP, SLOP] : undefined,
    // 列表自己也要滚，两个手势一起响应，走过的路由 splitPull 分
    simultaneousWith: list?.gesture,

    onBegin: () => {
      "worklet";
      taken.set(0);
      pulled.set(0);
      scrolled.set(false);
    },

    onUpdate: (event) => {
      "worklet";
      const touchingList = touching !== undefined && touching.get();
      const atTop = scrollOffset === undefined || scrollOffset.get() <= 0;
      if (touchingList && !atTop) scrolled.set(true);

      const next = splitPull(
        { taken: taken.get(), pulled: pulled.get() },
        { moved: outward(edge, event.translationX, event.translationY), touchingList, atTop },
      );

      taken.set(next.taken);
      pulled.set(next.pulled);
      dragOffset.set(next.pulled);
    },

    onDeactivate: (event) => {
      "worklet";
      // 被系统打断时也会走到这里，不是使用者松的手，只归位
      const released = !event.canceled;

      const far = shouldClose({
        distance: outward(edge, event.translationX, event.translationY) - taken.get(),
        // 用力把列表甩回顶上不算甩面板，这时只看拖了多远
        velocity: scrolled.get() ? 0 : outward(edge, event.velocityX, event.velocityY),
        size: size.get(),
      });

      if (released && far) scheduleOnRN(release);
      else dragOffset.set(move(0));
    },
  });

  const style = useAnimatedStyle(() => {
    const out = (1 - progress.get()) * size.get() + dragOffset.get();
    const shift = outward(edge, out, out);
    return { transform: [sideways ? { translateX: shift } : { translateY: shift }] };
  });

  const onLayout = ({ nativeEvent: { layout } }: LayoutChangeEvent) => {
    size.set(sideways ? layout.width : layout.height);
  };

  return { gesture, onLayout, style, dragOffset };
}

/**
 * 能拖着关的面板里面的滚动列表。返回值传给 useSheetDrag 的 list，再把 gesture 和 scroll 接到滚动区上。
 * 内容不到一屏、滚不动时也照样用，整块就都能拖。规格见 docs/mobile/behavior.md
 */
export function useSheetList(): SheetList {
  const ref = useAnimatedRef<ComponentRef<typeof ScrollView>>();
  const scrollOffset = useSharedValue(0);
  const touching = useSharedValue(false);
  const dragOffset = useSharedValue(0);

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
    if (dragOffset.get() <= 0) scrollOffset.set(y);
    // 面板拖出来了，列表停在原处不滚。手指又往上推时，先把面板推回去
    else if (y !== scrollOffset.get()) scrollTo(ref, 0, scrollOffset.get(), false);
  });

  return {
    gesture,
    scroll: { ref, onScroll, bounces: false, overScrollMode: "never" },
    scrollOffset,
    touching,
    dragOffset,
  };
}
