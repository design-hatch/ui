import { type ComponentRef, type RefObject, useLayoutEffect, useRef, useState } from "react";
import {
  type LayoutChangeEvent,
  useWindowDimensions,
  type View,
  type ViewStyle,
} from "react-native";
import {
  type BubbleShape,
  type BubbleSide,
  type BubbleSize,
  type BubbleTarget,
  bubbleWidest,
  placeBubble,
} from "./internal/bubble-place";

export type { BubbleShape, BubbleSide, BubbleTarget } from "./internal/bubble-place";

export type BubbleAnchor = {
  /** 写在包住目标的 View 上，它要写 collapsable={false} */
  ref: RefObject<ComponentRef<typeof View> | null>;
  /** 目标在屏幕上的哪里，打开时量一次。没量出来是 null，先不要打开浮层 */
  target: BubbleTarget | null;
};

/** 打开时量出目标在屏幕上的位置 */
export function useBubbleAnchor(visible: boolean): BubbleAnchor {
  const ref = useRef<ComponentRef<typeof View>>(null);
  const [target, setTarget] = useState<BubbleTarget | null>(null);
  useLayoutEffect(() => {
    if (!visible) return;
    ref.current?.measureInWindow((x, y, width, height) => setTarget({ x, y, width, height }));
  }, [visible]);
  return { ref, target };
}

export type BubbleOptions = {
  /** 气泡指着的目标在屏幕上的位置和大小，打开时量出来 */
  target: BubbleTarget;
  /** 想放在哪一边，放不下时自动换到对面 */
  placement: BubbleSide;
  /** 气泡和箭头的尺寸，由组件库按自己的设计传 */
  shape: BubbleShape;
  /** 屏幕上下的安全区，由组件库读好传进来 */
  insets: {
    /** 屏幕上边的安全区 */
    top: number;
    /** 屏幕下边的安全区 */
    bottom: number;
  };
};

export type Bubble = {
  /** 实际放在了哪一边，箭头朝哪由它定 */
  side: BubbleSide;
  /** 写在气泡最外层上，量它有多大 */
  onLayout: (event: LayoutChangeEvent) => void;
  /** 写进气泡最外层的 style：放在哪、最宽多少 */
  style: ViewStyle;
  /** 写进箭头的 style。箭头放在气泡里面 */
  arrow: ViewStyle;
};

/** 气泡放在哪、箭头指着哪。写在 Overlay 的 children 里面。规格见 docs/mobile/behavior.md */
export function useBubble({ target, placement, shape, insets }: BubbleOptions): Bubble {
  const { width, height } = useWindowDimensions();
  const [size, setSize] = useState<BubbleSize>({ width: 0, height: 0 });
  const { side, bubble, arrow } = placeBubble({
    wanted: placement,
    target,
    bubble: size,
    screen: { width, height, top: insets.top, bottom: insets.bottom },
    shape,
  });
  return {
    side,
    onLayout: ({ nativeEvent }) => setSize(nativeEvent.layout),
    style: {
      position: "absolute",
      maxWidth: bubbleWidest(side, target, { width }, shape),
      ...bubble,
    },
    arrow: { position: "absolute", ...arrow },
  };
}
