import { contentSides } from "@ui/base-native/sides";
import { useSafeAreaFrame, useSafeAreaInsets } from "react-native-safe-area-context";

/** 从多宽起不再铺满 */
const WIDE = 600;
/** 内容最宽多少，包括左右各 16 的边距 */
export const WIDEST = 560;

/**
 * 内容左右各让出多少：宽屏上最宽 560 并居中，系统占着左右两边时也让开。
 * gap 是内容自己的边距，一般是 16；通栏的列表不传。写在 contentContainerStyle 里，手指放在两边的空处也能滚动。
 * 按所在的那一块算：列表和详情并排时，外面用 SafeAreaFrameContext 和 SafeAreaInsetsContext 写明每一栏的宽和安全区
 */
export function useSides(gap = 0) {
  const { width } = useSafeAreaFrame();
  return contentSides({ width, insets: useSafeAreaInsets(), wide: WIDE, widest: WIDEST, gap });
}
