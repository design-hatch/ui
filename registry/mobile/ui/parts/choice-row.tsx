import type { ReactNode } from "react";
import { Platform, Pressable, View } from "react-native";
import { cx } from "@/components/ui/lib";
import { Text } from "@/components/ui/text";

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

/**
 * iOS 没有复选和单选，React Native 会念成英文的“checkbox, checked”，中文翻译是空的；
 * 改用按钮加“已选定”，系统会念中文
 */
function describe(role: "checkbox" | "radio", checked: boolean | "mixed", disabled: boolean) {
  if (Platform.OS !== "ios")
    return { accessibilityRole: role, accessibilityState: { checked, disabled } };
  return {
    accessibilityRole: "button" as const,
    accessibilityState: { selected: checked === true, disabled },
    accessibilityValue: checked === "mixed" ? { text: "部分选中" } : undefined,
  };
}

/** 前面是框或圈，后面是文字，点文字也能选中。放在竖排里时整行都能点 */
export function ChoiceRow({
  role,
  checked,
  onPress,
  mark,
  label,
  size = "lg",
  disabled = false,
  className,
  testID,
}: ChoiceRowProps & {
  role: "checkbox" | "radio";
  checked: boolean | "mixed";
  onPress: () => void;
  /** 画出框或圈 */
  mark: (pressed: boolean) => ReactNode;
}) {
  return (
    <Pressable
      {...describe(role, checked, disabled)}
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
              size === "lg" ? "text-ui-lg" : "text-ui-md",
              disabled ? "text-ui-text-disabled" : "text-ui-text-primary",
            )}
          >
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}
