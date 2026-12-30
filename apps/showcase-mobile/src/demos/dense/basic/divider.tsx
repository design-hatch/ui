import { View } from "react-native";
import { Divider } from "@ui/mobile-dense/divider";
import { Text } from "@ui/mobile-dense/text";
import { Section } from "../../../section";

export function DividerDemo() {
  return (
    <Section title="分割线">
      <View className="-mx-4 bg-dense-bg-surface">
        <Text className="px-4 py-3 text-dense-md text-dense-text-primary">上面的内容</Text>
        <Divider />
        <Text className="px-4 py-3 text-dense-md text-dense-text-primary">下面的内容</Text>
      </View>
    </Section>
  );
}
