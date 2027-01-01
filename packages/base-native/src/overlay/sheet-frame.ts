import { useWindowDimensions, type ViewProps, type ViewStyle } from "react-native";
import { type SheetInsets, sheetSize } from "./internal/sheet-size";

export type { SheetInsets } from "./internal/sheet-size";

export type SheetFrameOptions = {
  /** 屏幕的安全区，由组件库读好传进来。底部的安全区不在这里管，由组件库在面板里面留出来 */
  insets: SheetInsets;
  /** 面板最宽多少，屏幕更宽时居中。由组件库的设计定 */
  widest: number;
};

export type SheetFrame = {
  /** 展开到铺满浮层的那一层 View 上：面板贴底、居中，顶部让开安全区，空处的点按漏给遮罩 */
  container: Pick<ViewProps, "pointerEvents" | "style">;
  /** 写进滑动的那一层 Animated.View 的 style，和 useSheetDrag 的 style 放在一起 */
  slide: ViewStyle;
  /** 写进画出来的面板的 style：里面的内容左右让出多少，平时都是 0 */
  panel: {
    /** 左边让出多少 */
    paddingLeft: number;
    /** 右边让出多少 */
    paddingRight: number;
  };
  /** 面板要往屏幕下面多铺多高。怎么画由组件库定，底色和面板一样 */
  below: number;
};

/** iOS 27 的键盘上面两个角是圆的，面板不往下多铺一截，角上会露出后面的遮罩 */
const BELOW = 40;

/**
 * 从屏幕底部滑入的面板放在哪、最大多大。写在 Overlay 的 children 里面，拖动关闭另外用 useSheetDrag。
 * 弹层盖住整个屏幕，按窗口的宽高算，不看自己写在哪一栏
 */
export function useSheetFrame({ insets, widest }: SheetFrameOptions): SheetFrame {
  const window = useWindowDimensions();
  const { maxHeight, ...panel } = sheetSize({ window, insets, widest });
  return {
    container: {
      pointerEvents: "box-none",
      style: { flex: 1, alignItems: "center", justifyContent: "flex-end", paddingTop: insets.top },
    },
    // 能缩：键盘弹出、屏幕又矮时跟着变矮，标题和关闭按钮不会顶到屏幕外面
    slide: { width: "100%", maxWidth: widest, maxHeight, flexShrink: 1 },
    panel,
    below: BELOW,
  };
}
