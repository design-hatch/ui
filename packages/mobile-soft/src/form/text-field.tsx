import type { TextInputHandle } from "@ui/base-native/text-input";
import type { ReactNode } from "react";
import { Pressable } from "react-native";
import { type FieldClassNames, InputField, type InputFieldProps } from "../common/field";
import { CheckIcon, CloseIcon } from "../common/icons";
import { cx, type IconComponent, useColor } from "../common/lib";
import { Text } from "../common/text";

/** 从外面让它开始输入，例如键盘上点了“下一项” */
export type FieldRef = TextInputHandle;

export type TextFieldClassNames = FieldClassNames;

export type TextFieldProps = InputFieldProps & {
  classNames?: TextFieldClassNames;
  /** 已通过校验，右侧显示勾 */
  ok?: boolean;
  icon?: IconComponent;
  /** 左侧放的内容，排在 icon 后面，例如能点开选择器的区号。禁用和只读时要自己变淡、自己不能点 */
  leading?: ReactNode;
  /** 右侧的文字操作，例如“获取验证码” */
  action?: { label: string; onPress: () => void; disabled?: boolean };
};

/** 文本框 TextField：没填时标签在中间，填写后缩到上方 */
export function TextField({
  ok = false,
  icon: LeadingIcon,
  leading,
  action,
  ...field
}: TextFieldProps) {
  const { label, value, onChangeText, error, disabled = false, readOnly = false } = field;
  const iconColor = useColor(disabled ? "text-disabled" : "text-secondary");
  const successColor = useColor("success-text");

  return (
    <InputField
      {...field}
      leading={
        <>
          {LeadingIcon && <LeadingIcon size={20} color={iconColor} />}
          {leading}
        </>
      }
      trailing={(focused) => (
        <>
          {focused && value !== "" && !disabled && !readOnly ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`清空${label}`}
              hitSlop={14}
              onPress={() => onChangeText?.("")}
            >
              <CloseIcon size={20} color={iconColor} />
            </Pressable>
          ) : (
            ok && !error && <CheckIcon size={20} color={successColor} />
          )}
          {action && (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: disabled || action.disabled }}
              disabled={disabled || action.disabled}
              hitSlop={14}
              onPress={action.onPress}
            >
              {({ pressed }) => (
                <Text
                  className={cx(
                    "text-soft-md transition-opacity duration-100",
                    disabled
                      ? "font-soft-medium text-soft-text-disabled"
                      : action.disabled
                        ? "text-soft-text-secondary"
                        : "font-soft-medium text-soft-brand-text",
                    pressed ? "opacity-60" : "opacity-100",
                  )}
                >
                  {action.label}
                </Text>
              )}
            </Pressable>
          )}
        </>
      )}
    />
  );
}
