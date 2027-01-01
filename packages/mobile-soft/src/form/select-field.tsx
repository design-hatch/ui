import { FieldBox, type FieldBoxProps, isCollapsed } from "../parts/field-box";
import { CollapseIcon, ExpandIcon } from "../common/icons";
import { usePressable } from "@ui/base-native/pressable";
import { spokenLabel } from "@ui/base-native/text-input";
import { useSunken } from "../common/environment";
import { cx, type IconComponent, useColor } from "../common/lib";
import { Text } from "../common/text";

export type SelectFieldProps = FieldBoxProps & {
  /** 选好的内容，直接显示出来；没选时传空字符串 */
  value: string;
  /** 点按时调用，由使用方打开选择器或日历 */
  onPress?: () => void;
  /** 选择器正开着 */
  open?: boolean;
  placeholder?: string;
  /** 代替箭头的图标，例如日期用日历、地点用定位 */
  icon?: IconComponent;
  testID?: string;
};

/** 选择框 SelectField：样子和文本框一样，点按后从底部弹出选择器，不弹出键盘 */
export function SelectField({
  value,
  onPress,
  open = false,
  placeholder = "请选择",
  icon,
  ...field
}: SelectFieldProps) {
  const { label, helper, error, disabled = false } = field;
  const sunken = useSunken(field.sunken);
  const empty = value === "";
  const collapsed = isCollapsed({ empty, active: open, error, disabled, placeholder });
  const iconColor = useColor(disabled ? "text-disabled" : "text-secondary");
  const Icon = icon ?? (open ? CollapseIcon : ExpandIcon);
  const button = usePressable({
    label: spokenLabel(label, field.requirement),
    value: value || placeholder,
    expanded: open,
    disabled,
    onPress,
  });

  return (
    <FieldBox
      {...field}
      sunken={sunken}
      {...button.props}
      accessibilityHint={error ?? helper}
      collapsed={collapsed}
      active={open}
      trailing={<Icon size={20} color={iconColor} />}
    >
      {!collapsed && (
        <Text
          className={cx(
            "text-soft-lg",
            disabled
              ? "text-soft-text-disabled"
              : empty
                ? // 凹陷底色上的占位文字深一档，不然对比度不到 4.5
                  sunken
                  ? "text-soft-text-secondary"
                  : "text-soft-text-tertiary"
                : "text-soft-text-primary",
          )}
        >
          {value || placeholder}
        </Text>
      )}
    </FieldBox>
  );
}
