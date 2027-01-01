import { usePackedPressable } from "@ui/base-native/packed-pressable";
import { Pressable, View } from "react-native";
import { StarIcon } from "../common/icons";
import { cx, useColor } from "../common/lib";

const STARS = [1, 2, 3, 4, 5] as const;

export type RatingProps = {
  /** 0 到 5，0 是还没打分 */
  value: number;
  onValueChange?: (value: number) => void;
  /** 只用来排布，例如 mt-2。要居中时，外面包一层 items-center */
  className?: string;
  testID?: string;
};

/**
 * 评分 Rating：点星星打分，可以修改。未选的星星颜色浅，旁边要用文字写出当前分数。
 * 只展示一个分数时不用它，应用用 icons 里的 StarIcon 和文字自己拼，颜色取 useColor("rating-solid")
 */
export function Rating({ value, onValueChange, className, testID }: RatingProps) {
  const solid = useColor("rating-solid");
  const empty = useColor("rating-empty");
  return (
    <View testID={testID} className={cx("flex-row", className)}>
      {STARS.map((star) => (
        <StarButton
          key={star}
          filled={star <= value}
          colors={{ solid, empty }}
          onPress={() => star !== value && onValueChange?.(star)}
        />
      ))}
    </View>
  );
}

function StarButton({
  filled,
  colors,
  onPress,
}: {
  filled: boolean;
  colors: { solid: string; empty: string };
  onPress: () => void;
}) {
  // 星星挨着，点按区域只补上下
  const button = usePackedPressable({ onPress });
  return (
    <Pressable {...button.props} className="h-11 w-11 items-center justify-center">
      <StarIcon size={32} color={colors.empty} />
      <View
        className={cx(
          "absolute transition-opacity duration-100",
          filled ? "opacity-100" : "opacity-0",
        )}
      >
        <StarIcon size={32} color={colors.solid} />
      </View>
    </Pressable>
  );
}
