import { useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { usePressable } from "@ui/base-native/pressable";
import { Input, type InputInstance, type InputProps } from "@ui/base-native/text-input";

// 用法示例，只做类型检查，不打进包。

type FieldProps = Omit<InputProps, "value" | "onFocusChange"> & {
  label: string;
  value: string;
  helper?: string;
  error?: string;
};

/** 标签在框里，点框里任何地方都开始输入。没填时标签留在输入的位置上当提示，开始填就缩到上面 */
export function FloatingLabelField({ label, helper, error, placeholder, ...input }: FieldProps) {
  const [focused, setFocused] = useState(false);
  const field = useRef<InputInstance>(null);
  const box = usePressable({ onPress: () => field.current?.focus(), packed: true });

  // 标签什么时候留在输入的位置上由组件库定，这里是最简单的一种：没填，也没在填
  const covered = input.value === "" && !focused;

  const note = error ?? helper;

  return (
    <View>
      <Pressable {...box.props}>
        {/* 标签怎么上移、缩小由组件库画，看 covered 和 focused 来画 */}
        <Text>{label}</Text>
        {/* 标签占着位置时先不显示提示文字 */}
        <Input
          {...input}
          ref={field}
          onFocusChange={setFocused}
          placeholder={covered ? undefined : placeholder}
        />
      </Pressable>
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
      <View style={{ borderWidth: focused ? 2 : 1 }}>
        <Input {...input} onFocusChange={setFocused} />
      </View>
      {note !== undefined && <Text>{note}</Text>}
    </View>
  );
}
