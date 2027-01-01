import { useSheetFrame } from "@ui/base-native/sheet-frame";
import { contentSides } from "../parts/content-sides";
import { useSafeAreaFrame, useSafeAreaInsets } from "react-native-safe-area-context";

/** 从多宽起不再铺满 */
const WIDE = 600;
/** 内容最宽多少，包括左右各 16 的边距 */
export const WIDEST = 560;
/** 悬浮的底部标签栏盖住多高。内容最下面留出这么多，再加上底部安全区：标签栏高 72，最后一条停在它上方 16 */
export const TAB_BAR_SPACE = 88;

/**
 * 内容左右各让出多少：宽屏上最宽 560 并居中，系统占着左右两边时也让开，例如 iPhone Duo 展开后右上角的时间。
 * gap 是内容自己的边距，一般是 16。写在 contentContainerStyle 里，手指放在两边的空处也能滚动。
 * 按所在的那一块算：列表和详情并排时，外面用 SafeAreaFrameContext 和 SafeAreaInsetsContext 写明每一栏的宽和安全区
 */
export function useSides(gap = 0) {
  const { width } = useSafeAreaFrame();
  return contentSides({ width, insets: useSafeAreaInsets(), wide: WIDE, widest: WIDEST, gap });
}

/**
 * 底部弹出的一层最宽 560 并居中，这里取里面的内容还要让出多少：只有碰到左右安全区时才要，例如合上的 iPhone Duo。
 * 从 Sheet 弹出的不用管，自己排布的用，例如停在几档的面板 SnapSheet
 */
export function useSheetSides() {
  return useSheetFrame({ insets: useSafeAreaInsets(), widest: WIDEST }).panel;
}
