import { useState } from "react";
import { View } from "react-native";
import { ChevronRightIcon } from "@ui/mobile-soft/icons";
import { Text } from "@ui/mobile-soft/text";
import { TextButton, type TextButtonTone } from "@ui/mobile-soft/text-button";
import { Section } from "../../section";

const TONES: TextButtonTone[] = ["brand", "secondary", "info", "success", "warning", "error"];

/** 只有字的操作，没有底色和留白。平时是放进别的组件里的：输入框右边、横幅下面、标题旁边 */
export function TextButtonDemo() {
  const [count, setCount] = useState(0);
  return (
    <Section title="文字操作">
      <View className="flex-row flex-wrap items-center gap-x-5 gap-y-3">
        {TONES.map((tone) => (
          <TextButton key={tone} tone={tone} label="文字操作" onPress={() => setCount(count + 1)} />
        ))}
      </View>
      <Text className="text-soft-sm text-soft-text-secondary">点了 {count} 次</Text>
      <Text className="text-soft-xs text-soft-text-secondary">
        两种字号，三种粗细；带箭头；禁用
      </Text>
      <View className="flex-row flex-wrap items-center gap-x-5 gap-y-3">
        <TextButton size="lg" label="16 号" onPress={() => {}} />
        <TextButton label="14 号" onPress={() => {}} />
        <TextButton weight="regular" label="常规" onPress={() => {}} />
        <TextButton weight="semibold" label="加粗" onPress={() => {}} />
        <TextButton
          tone="secondary"
          weight="regular"
          label="全部"
          trailingIcon={ChevronRightIcon}
          onPress={() => {}}
        />
        <TextButton label="禁用" disabled />
      </View>
    </Section>
  );
}
