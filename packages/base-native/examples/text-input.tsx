import type { Ref } from "react";
import { Pressable, Text, TextInput, type TextInputProps, View } from "react-native";
import type { TextInputHandle, UseTextInput } from "../src/text-input";

// 用法示例，只做类型检查，不打进包。3B 实现以后把下面这一行换成真的引用。
declare const useTextInput: UseTextInput;

type FieldProps = Omit<
  TextInputProps,
  "value" | "onChangeText" | "editable" | "readOnly" | "ref"
> & {
  ref?: Ref<TextInputHandle>;
  label: string;
  value: string;
  onChangeText?: (value: string) => void;
  helper?: string;
  error?: string;
  disabled?: boolean;
  readOnly?: boolean;
};

/** 第一套：标签在框里。没填时标签留在输入的位置上当提示，开始填就缩到上面 */
export function SoftTextField({
  ref,
  label,
  value,
  onChangeText,
  helper,
  error,
  disabled,
  readOnly,
  placeholder,
  autoFocus,
  onFocus,
  onBlur,
  ...rest
}: FieldProps) {
  const input = useTextInput({
    ref,
    label,
    value,
    onChangeText,
    helper,
    error,
    disabled,
    readOnly,
    placeholder,
    autoFocus,
    onFocus,
    onBlur,
  });
  const note = error ?? helper;
  return (
    <View>
      <Pressable {...input.box}>
        {/* 标签怎么上移、缩小是这一套的画法，看 input.collapsed 和 input.focused 来画 */}
        <Text {...input.label}>{label}</Text>
        <TextInput
          {...rest}
          {...input.field}
          // 标签占着位置时先不显示提示文字
          placeholder={input.collapsed ? undefined : placeholder}
        />
      </Pressable>
      {note !== undefined && (
        <View {...input.note}>
          <Text>{note}</Text>
        </View>
      )}
    </View>
  );
}

/** 第二套：标签固定在框上面，框有描边。不用 collapsed，提示文字一直交给输入框 */
export function DenseTextField({
  ref,
  label,
  value,
  onChangeText,
  helper,
  error,
  disabled,
  readOnly,
  placeholder,
  autoFocus,
  onFocus,
  onBlur,
  ...rest
}: FieldProps) {
  const input = useTextInput({
    ref,
    label,
    value,
    onChangeText,
    helper,
    error,
    disabled,
    readOnly,
    autoFocus,
    onFocus,
    onBlur,
  });
  const note = error ?? helper;
  return (
    <View>
      <Text {...input.label}>{label}</Text>
      {/* 描边的粗细和颜色看 input.focused 和 error 来画 */}
      <Pressable {...input.box} style={{ borderWidth: input.focused ? 2 : 1 }}>
        <TextInput {...rest} {...input.field} placeholder={placeholder} />
      </Pressable>
      {note !== undefined && (
        <View {...input.note}>
          <Text>{note}</Text>
        </View>
      )}
    </View>
  );
}
