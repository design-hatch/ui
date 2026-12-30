import { View } from "react-native";
import { ChoiceRow, type ChoiceRowProps } from "../parts/choice-row";
import { cx } from "../common/lib";
import { PressLayer } from "../common/press-layer";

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
      ? "border-soft-text-disabled"
      : "border-soft-border-default"
    : error
      ? "border-soft-error-text"
      : selected
        ? "border-soft-border-selected"
        : "border-soft-border-strong";
  const dot = disabled
    ? "bg-soft-text-disabled"
    : error
      ? "bg-soft-error-text"
      : "bg-soft-border-selected";

  return (
    <ChoiceRow
      {...row}
      role="radio"
      checked={selected}
      onPress={() => onPress?.()}
      mark={(pressed) => (
        <View
          className={cx(
            "h-6 w-6 items-center justify-center overflow-hidden rounded-soft-full border-2 transition-colors duration-100",
            disabled ? "bg-soft-bg-disabled" : "bg-soft-bg-surface",
            border,
          )}
        >
          <PressLayer pressed={pressed} />
          <View
            className={cx(
              "h-3 w-3 rounded-soft-full transition-opacity duration-100",
              dot,
              selected ? "opacity-100" : "opacity-0",
            )}
          />
        </View>
      )}
    />
  );
}
