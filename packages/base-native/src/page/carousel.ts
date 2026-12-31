import { type ComponentRef, type RefObject, useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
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
  count: number;
  /** 一张多宽，参数是整个轮播的宽度 */
  slideWidth: (width: number) => number;
  /** 两张之间的距离 */
  gap: number;
  /** 第一张离左边、最后一张离右边的距离。滚动内容的左右留白写成同样的值 */
  margin: number;
  /** 每张停多久自动翻到下一张，单位毫秒。不传就不自动翻 */
  stay?: number;
  /** 读屏念什么。整个轮播当成一个，上下滑翻页，点两下打开当前这张 */
  spoken: {
    label: string;
    /** 当前这一张念什么，例如“第 1 张，共 3 张，海边” */
    value: (page: number) => string;
    next: string;
    previous: string;
  };
  /** 打开这一张，读屏点两下时调用。这一张不能点就返回 undefined */
  onOpen?: (page: number) => (() => void) | undefined;
};

export type Carousel = {
  /** 翻到了第几张，从 0 开始 */
  index: number;
  /** 一张多宽，写在每一张上 */
  slide: number;
  /** 展开到整个轮播外面的 View 上：量宽度、读屏 */
  box: Pick<
    ViewProps,
    | "accessible"
    | "accessibilityRole"
    | "accessibilityLabel"
    | "accessibilityValue"
    | "accessibilityActions"
    | "onAccessibilityAction"
    | "onLayout"
  > & { ref: RefObject<ComponentRef<typeof View> | null> };
  /** 展开到横着滚的 ScrollView 上。左右留白和间隔由组件库写在 contentContainerStyle 里 */
  scroller: Omit<ScrollViewProps, "ref"> & {
    ref: RefObject<ComponentRef<typeof ScrollView> | null>;
  };
};

/** 左右滑、一次停一张的轮播。规格见 docs/mobile/behavior.md */
export function useCarousel({
  count,
  slideWidth,
  gap,
  margin,
  stay,
  spoken,
  onOpen,
}: CarouselOptions): Carousel {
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
  const screenReader = useScreenReader();
  const playing = stay !== undefined && count > 1 && !held && !swiped && !still && !screenReader;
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

  const turn = (page: number) => {
    if (page < 0 || page >= count) return;
    // 直接翻过去，读屏马上能念出新的一张
    setReached(page);
    scroller.current?.scrollTo({ x: stops[page], animated: false });
  };
  const open = onOpen?.(index);

  return {
    index,
    slide,
    box: {
      ref: box,
      accessible: true,
      accessibilityRole: "adjustable",
      accessibilityLabel: spoken.label,
      accessibilityValue: { text: spoken.value(index) },
      accessibilityActions: [
        { name: "increment", label: spoken.next },
        { name: "decrement", label: spoken.previous },
        ...(open ? [{ name: "activate" }] : []),
      ],
      onAccessibilityAction: ({ nativeEvent: { actionName } }) => {
        if (actionName === "activate") open?.();
        else turn(actionName === "increment" ? index + 1 : index - 1);
      },
      onLayout: ({ nativeEvent }) => setWidth(nativeEvent.layout.width),
    },
    scroller: {
      ref: scroller,
      importantForAccessibility: "no-hide-descendants",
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

/** 读屏开着没有 */
function useScreenReader(): boolean {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isScreenReaderEnabled().then(setEnabled);
    const listener = AccessibilityInfo.addEventListener("screenReaderChanged", setEnabled);
    return () => listener.remove();
  }, []);
  return enabled;
}
