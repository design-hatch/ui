import { type AccessibilityActionEvent, Pressable, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { cx, useColor } from "@/components/ui/lib";
import { Text } from "@/components/ui/text";

const STARS = [1, 2, 3, 4, 5] as const;

/** 圆胖的实心五角星，不描边 */
function Star({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        fill={color}
        d="M9.501 3.071a2.892 2.892 0 0 1 4.998 0l1.406 2.414q0.624 1.071 1.835 1.333l2.73 0.591a2.892 2.892 0 0 1 1.545 4.754l-1.862 2.083q-0.825 0.924-0.701 2.157l0.282 2.779a2.892 2.892 0 0 1-4.044 2.938l-2.556-1.127q-1.134-0.499-2.268 0l-2.556 1.127a2.892 2.892 0 0 1-4.044-2.938l0.282-2.779q0.124-1.233-0.701-2.157l-1.862-2.083a2.892 2.892 0 0 1 1.545-4.754l2.73-0.591q1.211-0.262 1.835-1.333z"
      />
    </Svg>
  );
}

export type RatingProps = {
  /** 0 到 5，0 是还没打分 */
  value: number;
  onValueChange?: (value: number) => void;
  /** 读屏念的名称，说清给什么打分 */
  label: string;
  /** 只用来排布，例如 mt-2。要居中时，外面包一层 items-center */
  className?: string;
  testID?: string;
};

/** 评分 Rating：点星星打分，可以修改。未选的星星颜色浅，旁边要用文字写出当前分数 */
export function Rating({ value, onValueChange, label, className, testID }: RatingProps) {
  const solid = useColor("rating-solid");
  const empty = useColor("rating-empty");
  return (
    <View
      // 读屏把五颗星当成一个，上下滑动调整
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{
        min: 0,
        max: 5,
        now: value,
        text: value > 0 ? `${value} 星` : "未评分",
      }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={({ nativeEvent }: AccessibilityActionEvent) => {
        // 打过分以后只能改，不能退回未评分
        const next = nativeEvent.actionName === "increment" ? value + 1 : value - 1;
        if (next >= 1 && next <= 5) onValueChange?.(next);
      }}
      testID={testID}
      className={cx("flex-row self-start", className)}
    >
      {STARS.map((star) => (
        <Pressable
          key={star}
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          // 高 44，点按区域扩大到 48；星星挨着，左右不扩大
          hitSlop={{ top: 2, bottom: 2 }}
          onPress={() => star !== value && onValueChange?.(star)}
          className="h-11 w-11 items-center justify-center"
        >
          <Star size={32} color={empty} />
          <View
            className={cx(
              "absolute transition-opacity duration-100",
              star <= value ? "opacity-100" : "opacity-0",
            )}
          >
            <Star size={32} color={solid} />
          </View>
        </Pressable>
      ))}
    </View>
  );
}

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
    <View
      accessible
      accessibilityLabel={[`${text} 分`, description].filter(Boolean).join("，")}
      className={cx("flex-row items-center gap-1", className)}
    >
      <Star size={16} color={solid} />
      <Text className="text-ui-md font-semibold text-ui-text-primary">{text}</Text>
      {description && (
        <Text numberOfLines={1} className="shrink text-ui-sm text-ui-text-secondary">
          {description}
        </Text>
      )}
    </View>
  );
}
