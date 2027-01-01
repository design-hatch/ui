import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import { cx } from "../common/lib";
import { Text } from "../common/text";
import { useDisabled } from "../common/environment";

/** 复选和单选共用的部分 */
export type ChoiceRowProps = {
  label: string;
  /** 文字大小。md 小一号，用在同意条款里，和后面的链接一样大 */
  size?: "lg" | "md";
  disabled?: boolean;
  /** 只用来排布，例如 flex-1 */
  className?: string;
  testID?: string;
};

/** 前面是框或圈，后面是文字，点文字也能选中。放在竖排里时整行都能点 */
export function ChoiceRow({
  onPress,
  mark,
  label,
  size = "lg",
  disabled: wantsDisabled,
  className,
  testID,
}: ChoiceRowProps & {
  onPress: () => void;
  /** 画出框或圈 */
  mark: (pressed: boolean) => ReactNode;
}) {
  const disabled = useDisabled(wantsDisabled);
  return (
    <Pressable
      disabled={disabled}
      // 高 44，点按区域扩大到 48
      hitSlop={{ top: 2, bottom: 2 }}
      onPress={onPress}
      testID={testID}
      className={className}
    >
      {({ pressed }) => (
        <View className="min-h-11 flex-row items-center gap-3 py-2">
          {mark(pressed)}
          <Text
            className={cx(
              "shrink",
              size === "lg" ? "text-soft-lg" : "text-soft-md",
              disabled ? "text-soft-text-disabled" : "text-soft-text-primary",
            )}
          >
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}
