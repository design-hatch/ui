import { View } from "react-native";
import { ChoiceRow, type ChoiceRowProps } from "@/components/ui/parts/choice-row";
import { cx } from "@/components/ui/lib";
import { PressLayer } from "@/components/ui/press-layer";

export type RadioProps = ChoiceRowProps & {
  selected: boolean;
  onPress?: () => void;
  /** 没通过检查，例如必选的一组还没选。原因要另外用文字写出来 */
  error?: boolean;
};

/** 单选 Radio：从少量选项里选一个，超过五个时改用选择器。一组外面套一层 accessibilityRole="radiogroup" 的 View */
export function Radio({ selected, onPress, error = false, ...row }: RadioProps) {
  const { disabled } = row;
  const border = disabled
    ? selected
      ? "border-ui-text-disabled"
      : "border-ui-border-default"
    : error
      ? "border-ui-error-text"
      : selected
        ? "border-ui-border-selected"
        : "border-ui-border-strong";
  const dot = disabled
    ? "bg-ui-text-disabled"
    : error
      ? "bg-ui-error-text"
      : "bg-ui-border-selected";

  return (
    <ChoiceRow
      {...row}
      role="radio"
      checked={selected}
      onPress={() => onPress?.()}
      mark={(pressed) => (
        <View
          className={cx(
            "h-6 w-6 items-center justify-center overflow-hidden rounded-ui-full border-2 transition-colors duration-100",
            disabled ? "bg-ui-bg-disabled" : "bg-ui-bg-surface",
            border,
          )}
        >
          <PressLayer pressed={pressed} />
          <View
            className={cx(
              "h-3 w-3 rounded-ui-full transition-opacity duration-100",
              dot,
              selected ? "opacity-100" : "opacity-0",
            )}
          />
        </View>
      )}
    />
  );
}
