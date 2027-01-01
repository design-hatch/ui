import { FieldBox, type FieldCommonProps } from "../parts/field-box";
import { isLabelCollapsed } from "../parts/label-state";
import { CollapseIcon, ExpandIcon } from "../common/icons";
import { usePressable } from "@ui/base-native/pressable";
import { useDisabled, useSunken } from "../common/environment";
import { cx, type IconComponent, useColor } from "../common/lib";
import { Text } from "../common/text";

export type SelectFieldProps = FieldCommonProps & {
  /** 选好的内容，直接显示出来；没选时传空字符串 */
  value: string;
  /** 点按时调用，由使用方打开选择器或日历 */
  onPress?: () => void;
  /** 选择器正开着 */
  open?: boolean;
  /** 没选时的提示，默认“请选择”。标签占着位置时不显示 */
  placeholder?: string;
  /** 代替箭头的图标，例如选日期的用日历 */
  icon?: IconComponent;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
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
  const { error } = field;
  const disabled = useDisabled(field.disabled);
  const sunken = useSunken(field.sunken);
  const empty = value === "";
  const collapsed = isLabelCollapsed({ empty, active: open, error, disabled, placeholder });
  const iconColor = useColor(disabled ? "text-disabled" : "text-secondary");
  const Icon = icon ?? (open ? CollapseIcon : ExpandIcon);
  const button = usePressable({
    disabled,
    onPress,
  });

  return (
    <FieldBox
      {...field}
      sunken={sunken}
      {...button.props}
      collapsed={collapsed}
      active={open}
      trailing={<Icon size={20} color={iconColor} />}
    >
      {!collapsed && (
        <Text
          className={cx(
            "text-ui-lg",
            disabled
              ? "text-ui-text-disabled"
              : empty
                ? // 凹陷底色上的占位文字深一档，不然对比度不到 4.5
                  sunken
                  ? "text-ui-text-secondary"
                  : "text-ui-text-tertiary"
                : "text-ui-text-primary",
          )}
        >
          {value || placeholder}
        </Text>
      )}
    </FieldBox>
  );
}
