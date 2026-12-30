import { View } from "react-native";
import { Divider } from "@ui/mobile-soft/divider";
import { Section } from "../../../section";

/** 依次是通栏，从文字、图标、头像和图片后面开始的缩进，带文字 */
export function DividerDemo() {
  return (
    <Section title="分割线">
      <View className="gap-5">
        <Divider />
        <Divider inset="inset" />
        <Divider inset="inset-icon" />
        <Divider inset="inset-media" />
        <Divider inset="inset-image" />
        <Divider label="或" />
      </View>
    </Section>
  );
}
