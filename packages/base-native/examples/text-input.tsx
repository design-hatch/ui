import { useState } from "react";
import { Text, View } from "react-native";
import { Input, InputBox, type InputProps } from "@ui/base-native/text-input";

// 用法示例，只做类型检查，不打进包。

type FieldProps = Omit<InputProps, "value" | "onFocusChange"> & {
  label: string;
  value: string;
  helper?: string;
  error?: string;
};

/** 标签在框里。没填时标签留在输入的位置上当提示，开始填就缩到上面 */
export function FloatingLabelField({ label, helper, error, placeholder, ...input }: FieldProps) {
  const [focused, setFocused] = useState(false);
  // 标签什么时候留在输入的位置上由组件库定，这里是最简单的一种：没填，也没在填
  const covered = input.value === "" && !focused;
  const note = error ?? helper;
  return (
    <View>
      <InputBox>
        {/* 标签怎么上移、缩小由组件库画，看 covered 和 focused 来画 */}
        <Text>{label}</Text>
        {/* 标签占着位置时先不显示提示文字 */}
        <Input
          {...input}
          onFocusChange={setFocused}
          placeholder={covered ? undefined : placeholder}
        />
      </InputBox>
      {note !== undefined && <Text>{note}</Text>}
    </View>
  );
}

/** 标签固定在框上面，框有描边 */
export function FixedLabelField({ label, helper, error, ...input }: FieldProps) {
  const [focused, setFocused] = useState(false);
  const note = error ?? helper;
  return (
    <View>
      <Text>{label}</Text>
      {/* 描边的粗细和颜色看 focused 和 error 来画 */}
      <InputBox style={{ borderWidth: focused ? 2 : 1 }}>
        <Input {...input} onFocusChange={setFocused} />
      </InputBox>
      {note !== undefined && <Text>{note}</Text>}
    </View>
  );
}
