import { useToggle } from "@ui/base-native/toggle";
import { View } from "react-native";
import { ChoiceRow, type ChoiceRowProps } from "../parts/choice-row";
import { CheckIcon, MinusIcon } from "../common/icons";
import { cx, useColor } from "../common/lib";
import { PressLayer } from "../common/press-layer";
import { useDisabled } from "../common/environment";

/**
 * 复选框选没选中
 *
 * - `true`：选中
 * - `false`：没选
 * - `mixed`：部分选中，下面的几项只选了一些，框里画一条横线
 */
export type CheckboxValue = boolean | "mixed";

export type CheckboxProps = ChoiceRowProps & {
  /** 选没选中，由使用方保存 */
  value: CheckboxValue;
  /** 部分选中时点一下，变成已选 */
  onValueChange?: (value: boolean) => void;
  /** 没通过检查，例如没勾选必须同意的条款。原因要另外用文字写出来 */
  error?: boolean;
};

/** 复选 Checkbox：用于多选或同意条款 */
export function Checkbox({ value, onValueChange, error = false, ...row }: CheckboxProps) {
  const disabled = useDisabled(row.disabled);
  // 部分选中当作没全选，点一下变成已选
  const toggle = useToggle(value === true, (next) => onValueChange?.(next));
  const filled = value !== false;
  const iconColor = useColor(disabled ? "bg-surface" : error ? "error-on-solid" : "brand-on-solid");

  const look = (pressed: boolean) => {
    if (!filled) {
      if (disabled) return "border-soft-border-default bg-soft-bg-disabled";
      return cx(
        "bg-soft-bg-surface",
        error ? "border-soft-error-text" : "border-soft-border-strong",
      );
    }
    // 选中后没有描边：描边一直留着，颜色和底色相同，切换时框里的内容不会跳
    if (disabled) return "border-soft-text-disabled bg-soft-text-disabled";
    if (error)
      return pressed
        ? "border-soft-error-solid-pressed bg-soft-error-solid-pressed"
        : "border-soft-error-solid bg-soft-error-solid";
    return pressed
      ? "border-soft-brand-solid-pressed bg-soft-brand-solid-pressed"
      : "border-soft-brand-solid bg-soft-brand-solid";
  };

  return (
    <ChoiceRow
      {...row}
      onPress={toggle}
      mark={(pressed) => (
        <View
          className={cx(
            "h-6 w-6 items-center justify-center overflow-hidden rounded-soft-md border-2 transition-colors duration-100",
            look(pressed),
          )}
        >
          <PressLayer pressed={pressed && !filled} />
          {value === "mixed" ? (
            <MinusIcon size={16} color={iconColor} />
          ) : (
            value && <CheckIcon size={16} color={iconColor} />
          )}
        </View>
      )}
    />
  );
}
