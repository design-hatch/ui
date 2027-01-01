import { View } from "react-native";
import { Divider } from "@ui/mobile-soft/divider";
import { Section } from "../../section";

/** 依次是通栏，左边缩进 16、50、68、100，带文字。缩进是数值，前面放了多宽的东西就缩多少 */
export function DividerDemo() {
  return (
    <Section title="分割线">
      <View className="gap-5">
        <Divider />
        <Divider inset={16} />
        <Divider inset={50} />
        <Divider inset={68} />
        <Divider inset={100} />
        <Divider label="或" />
      </View>
    </Section>
  );
}
