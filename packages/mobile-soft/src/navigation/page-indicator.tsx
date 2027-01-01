import { useFollow } from "@ui/base-native/follow";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { cx } from "../common/lib";
import { motion } from "../common/motion";
import { Text } from "../common/text";

/** 超过这么多页，圆点就不好数了，改用数字 */
const MAX_DOTS = 5;
/** 圆点的边长，当前页的拉长 */
const DOT = { side: 8, active: 20 } as const;

export type PageIndicatorProps = {
  /** 当前是第几页，从 0 开始 */
  index: number;
  /** 一共几页 */
  count: number;
  /**
   * 用什么表示翻到了第几页，默认 5 页以内用圆点，更多时用数字
   *
   * - `dots`：一排圆点，当前的拉长
   * - `number`：写成数字，页数多时用
   */
  type?: "dots" | "number";
  /** 只用来排布，例如 self-center */
  className?: string;
};

/** 分页指示器 PageIndicator：引导页和轮播图翻到了第几页。只展示，不能点 */
export function PageIndicator({
  index,
  count,
  type = count > MAX_DOTS ? "number" : "dots",
  className,
}: PageIndicatorProps) {
  return (
    // 外面套一层：容器把这一层拉宽时，里面还是自己的大小
    <View className={cx("min-h-6 flex-row items-center", className)}>
      {type === "dots" ? (
        <View className="flex-row gap-1.5">
          {Array.from({ length: count }, (_, page) => (
            <Dot key={page} active={page === index} />
          ))}
        </View>
      ) : (
        <View className="min-h-6 justify-center rounded-soft-full bg-soft-bg-inverse px-2">
          <Text className="text-soft-xs font-soft-medium text-soft-text-inverse">
            {`${index + 1} / ${count}`}
          </Text>
        </View>
      )}
    </View>
  );
}

type DotProps = {
  /** 是不是当前那一页 */
  active: boolean;
};

/** 换页时，旧的缩短、新的拉长，总宽度不变 */
function Dot({ active }: DotProps) {
  const progress = useFollow({ motion, to: active ? 1 : 0 });
  const stretch = useAnimatedStyle(() => ({
    width: DOT.side + (DOT.active - DOT.side) * progress.get(),
  }));
  const highlight = useAnimatedStyle(() => ({ opacity: progress.get() }));
  return (
    <Animated.View style={[{ height: DOT.side }, stretch]}>
      <View className="flex-1 rounded-soft-full bg-soft-border-default" />
      <Animated.View style={[StyleSheet.absoluteFill, highlight]}>
        <View className="flex-1 rounded-soft-full bg-soft-border-selected" />
      </Animated.View>
    </Animated.View>
  );
}
