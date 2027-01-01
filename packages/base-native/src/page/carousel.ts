import { type ComponentRef, type RefObject, useEffect, useRef, useState } from "react";
import {
  AppState,
  type ScrollView,
  type ScrollViewProps,
  useWindowDimensions,
  type View,
  type ViewProps,
} from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { carouselStops, clampPage } from "./internal/carousel-stops";

export type CarouselOptions = {
  /** 一共几张 */
  count: number;
  /** 一张多宽，参数是整个轮播的宽度 */
  slideWidth: (width: number) => number;
  /** 两张之间的距离 */
  gap: number;
  /** 第一张离左边、最后一张离右边的距离。滚动内容的左右留白写成同样的值 */
  margin: number;
  /** 每张停多久自动翻到下一张，单位毫秒。不传就不自动翻 */
  stay?: number;
};

export type Carousel = {
  /** 翻到了第几张，从 0 开始 */
  index: number;
  /** 一张多宽，写在每一张上 */
  slide: number;
  /** 展开到整个轮播外面的 View 上，量宽度 */
  box: Pick<ViewProps, "onLayout"> & {
    /** 写在同一个 View 上，用来判断轮播还在不在屏幕里 */
    ref: RefObject<ComponentRef<typeof View> | null>;
  };
  /** 展开到横着滚的 ScrollView 上。左右留白和间隔由组件库写在 contentContainerStyle 里 */
  scroller: Omit<ScrollViewProps, "ref"> & {
    /** 滚动区的引用，自动翻页时用它滚动 */
    ref: RefObject<ComponentRef<typeof ScrollView> | null>;
  };
};

/** 左右滑、一次停一张的轮播。规格见 docs/mobile/behavior.md */
export function useCarousel({ count, slideWidth, gap, margin, stay }: CarouselOptions): Carousel {
  const screen = useWindowDimensions();
  const box = useRef<ComponentRef<typeof View>>(null);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  // 量出来之前先当成和屏幕一样宽
  const [width, setWidth] = useState(screen.width);
  const [reached, setReached] = useState(0);

  const index = clampPage(reached, count);
  const slide = slideWidth(width);
  const step = slide + gap;
  const stops = carouselStops({ count, width, slide, gap, margin });

  const [held, setHeld] = useState(false);
  const [swiped, setSwiped] = useState(false);
  const still = useReducedMotion();
  const playing = stay !== undefined && count > 1 && !held && !swiped && !still;
  const next = stops[index === count - 1 ? 0 : index + 1] ?? 0;
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      if (AppState.currentState !== "active") return;
      box.current?.measureInWindow((x, y, boxWidth, height) => {
        const visible = x < screen.width && x + boxWidth > 0 && y < screen.height && y + height > 0;
        if (visible) scroller.current?.scrollTo({ x: next, animated: true });
      });
    }, stay);
    return () => clearInterval(timer);
  }, [playing, stay, next, screen.width, screen.height]);

  return {
    index,
    slide,
    box: {
      ref: box,
      onLayout: ({ nativeEvent }) => setWidth(nativeEvent.layout.width),
    },
    scroller: {
      ref: scroller,
      horizontal: true,
      showsHorizontalScrollIndicator: false,
      // 滑得再快也只翻一张。不用 snapToOffsets：iOS 上它不理会 disableIntervalMomentum
      snapToInterval: step,
      disableIntervalMomentum: true,
      decelerationRate: "fast",
      scrollEventThrottle: 16,
      onScroll: ({ nativeEvent: { contentOffset } }) =>
        setReached(clampPage(Math.round(contentOffset.x / step), count)),
      // 宽度变了（转屏、展开折叠屏）还停在原来那张
      onContentSizeChange: () => scroller.current?.scrollTo({ x: stops[index], animated: false }),
      onTouchStart: () => setHeld(true),
      onTouchEnd: () => setHeld(false),
      onTouchCancel: () => setHeld(false),
      onScrollBeginDrag: () => setSwiped(true),
    },
  };
}
