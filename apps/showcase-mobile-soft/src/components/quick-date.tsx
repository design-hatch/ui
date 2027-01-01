import { usePressable } from "@ui/base-native/pressable";
import { Pressable, View } from "react-native";
import { cx } from "@ui/mobile-soft/lib";
import { PressLayer } from "@ui/mobile-soft/press-layer";
import { Text } from "@ui/mobile-soft/text";

export type QuickDateProps = {
  /** 今天、明天，或者星期几 */
  label: string;
  /** 几号，例如“26日” */
  date: string;
  selected?: boolean;
  /** 这一天不可选 */
  disabled?: boolean;
  onPress?: () => void;
  /** 只用来排布。一排放 4 个，每个写 flex-1 平分宽度 */
  className?: string;
  testID?: string;
};

/** 快选日期 QuickDate：放在日历上面，点一下就选好；和下面日历里选中的日子保持一致 */
export function QuickDate({
  label,
  date,
  selected = false,
  disabled = false,
  onPress,
  className,
  testID,
}: QuickDateProps) {
  const { props } = usePressable({ onPress, selected, disabled });
  return (
    <Pressable {...props} testID={testID} className={className}>
      {({ pressed }) => (
        <View
          className={cx(
            "min-h-soft-control-xl items-center justify-center rounded-soft-xl transition-colors duration-100",
            // 没有影子时也要写 shadow-none：去掉影子类会重新挂载，颜色就没有过渡了
            disabled
              ? "bg-soft-bg-disabled shadow-none"
              : selected
                ? "bg-soft-brand-muted shadow-none"
                : "bg-soft-bg-surface shadow-soft-sm",
          )}
        >
          <PressLayer pressed={pressed} className="rounded-soft-xl" />
          <Text
            className={cx(
              "text-soft-md font-soft-semibold",
              disabled
                ? "text-soft-text-disabled"
                : selected
                  ? "text-soft-brand-text"
                  : "text-soft-text-primary",
            )}
          >
            {label}
          </Text>
          <Text
            className={cx(
              "text-soft-xs",
              disabled
                ? "text-soft-text-disabled"
                : selected
                  ? "text-soft-brand-text"
                  : "text-soft-text-tertiary",
            )}
          >
            {date}
          </Text>
        </View>
      )}
    </Pressable>
  );
}
