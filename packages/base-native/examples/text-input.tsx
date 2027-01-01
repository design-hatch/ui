import type { Ref } from "react";
import { Pressable, Text, TextInput, type TextInputProps, View } from "react-native";
import { type TextInputHandle, useTextInput } from "@ui/base-native/text-input";

// 用法示例，只做类型检查，不打进包。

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

/** 标签在框里。没填时标签留在输入的位置上当提示，开始填就缩到上面 */
export function FloatingLabelField({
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
    value,
    onChangeText,
    disabled,
    readOnly,
    autoFocus,
    onFocus,
    onBlur,
  });
  // 标签什么时候留在输入的位置上由组件库定，这里是最简单的一种：没填，也没在填
  const covered = input.empty && !input.focused;
  const note = error ?? helper;
  return (
    <View>
      <Pressable {...input.box}>
        {/* 标签怎么上移、缩小由组件库画，看 covered 和 input.focused 来画 */}
        <Text>{label}</Text>
        <TextInput
          {...rest}
          {...input.field}
          // 标签占着位置时先不显示提示文字
          placeholder={covered ? undefined : placeholder}
        />
      </Pressable>
      {note !== undefined && <Text>{note}</Text>}
    </View>
  );
}

/** 标签固定在框上面，框有描边。提示文字一直交给输入框 */
export function FixedLabelField({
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
    value,
    onChangeText,
    disabled,
    readOnly,
    autoFocus,
    onFocus,
    onBlur,
  });
  const note = error ?? helper;
  return (
    <View>
      <Text>{label}</Text>
      {/* 描边的粗细和颜色看 input.focused 和 error 来画 */}
      <Pressable {...input.box} style={{ borderWidth: input.focused ? 2 : 1 }}>
        <TextInput {...rest} {...input.field} placeholder={placeholder} />
      </Pressable>
      {note !== undefined && <Text>{note}</Text>}
    </View>
  );
}
