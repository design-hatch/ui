import { StarIcon } from "@ui/mobile-soft/icons";
import { cx, useColor } from "@ui/mobile-soft/lib";
import { Text } from "@ui/mobile-soft/text";
import { View } from "react-native";

// 这个应用里只展示一个平均分的写法：一颗星、分数和数量，用组件库的星形图标和文字拼的

export type RatingSummaryProps = {
  /** 平均分，显示一位小数 */
  score: number;
  /** 分数后面的数量，例如“128 条评价” */
  description?: string;
  /** 只用来排布，例如 ml-auto */
  className?: string;
};

/** 评分展示 RatingSummary：只展示平均分，不用五颗星 */
export function RatingSummary({ score, description, className }: RatingSummaryProps) {
  const solid = useColor("rating-solid");
  const text = score.toFixed(1);
  return (
    <View className={cx("flex-row items-center gap-1", className)}>
      <StarIcon size={16} color={solid} />
      <Text className="text-soft-md font-soft-semibold text-soft-text-primary">{text}</Text>
      {description && (
        <Text numberOfLines={1} className="shrink text-soft-sm text-soft-text-secondary">
          {description}
        </Text>
      )}
    </View>
  );
}
