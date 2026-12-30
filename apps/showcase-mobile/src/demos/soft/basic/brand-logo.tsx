import { View } from "react-native";
import { BrandLogo } from "@ui/mobile-soft/brand-logo";
import { Text } from "@ui/mobile-soft/text";
import { Section } from "../../../section";

export function BrandLogoDemo() {
  return (
    <Section title="品牌标志">
      {/* 关于页最上面的写法 */}
      <View className="items-center gap-3 pb-2 pt-4">
        <BrandLogo />
        <View className="items-center">
          <Text className="text-soft-2xl font-bold text-soft-text-primary">应用名称</Text>
          <Text className="text-soft-md text-soft-text-secondary">版本 2.4.0</Text>
        </View>
      </View>
    </Section>
  );
}
