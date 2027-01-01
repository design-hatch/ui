import { usePressable } from "@ui/base-native/pressable";
import type { TextInputHandle } from "@ui/base-native/text-input";
import type { ReactNode } from "react";
import { Pressable } from "react-native";
import { type FieldClassNames, InputField, type InputCommonProps } from "../parts/field-box";
import { CheckIcon, CloseIcon } from "../common/icons";
import { Environment, useDisabled } from "../common/environment";
import { type IconComponent, useColor } from "../common/lib";

/** 从外面让它开始输入，例如键盘上点了“下一项” */
export type FieldRef = TextInputHandle;

export type TextFieldClassNames = FieldClassNames;

export type TextFieldProps = InputCommonProps & {
  /** 按部位加类名，改局部的样子 */
  classNames?: TextFieldClassNames;
  /** 已通过校验，右侧显示勾 */
  ok?: boolean;
  /** 框里最左边的图标，大小 20，例如手机号前面的电话 */
  icon?: IconComponent;
  /** 左侧放的内容，排在 icon 后面，例如能点开选择器的前缀。输入框禁用时跟着禁用，只读时要自己不能点 */
  leading?: ReactNode;
  /**
   * 右侧放的内容，排在清除按钮和勾的后面，例如一个 TextButton，或者一行说明的字。
   * 输入框禁用时，里面带 tone 的文字自己变淡，按钮、图标按钮跟着禁用
   */
  trailing?: ReactNode;
};

/** 文本框 TextField：没填时标签在中间，填写后缩到上方 */
export function TextField({
  ok = false,
  icon: LeadingIcon,
  leading,
  trailing,
  ...field
}: TextFieldProps) {
  const { value, onChangeText, error, readOnly = false } = field;
  const disabled = useDisabled(field.disabled);
  const iconColor = useColor(disabled ? "text-disabled" : "text-secondary");
  const successColor = useColor("success-text");

  return (
    <InputField
      {...field}
      leading={
        <>
          {LeadingIcon && <LeadingIcon size={20} color={iconColor} />}
          <Environment disabled={disabled}>{leading}</Environment>
        </>
      }
      trailing={(focused) => (
        <>
          {focused && value !== "" && !disabled && !readOnly ? (
            <ClearButton color={iconColor} onPress={() => onChangeText?.("")} />
          ) : (
            ok && !error && <CheckIcon size={20} color={successColor} />
          )}
          <Environment disabled={disabled}>{trailing}</Environment>
        </>
      )}
    />
  );
}

type ClearButtonProps = {
  /** 图标的颜色 */
  color: string;
  /** 点按时清空文字 */
  onPress: () => void;
};

function ClearButton({ color, onPress }: ClearButtonProps) {
  const button = usePressable({ onPress });
  return (
    <Pressable {...button.props}>
      <CloseIcon size={20} color={color} />
    </Pressable>
  );
}
