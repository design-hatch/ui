import { View } from "react-native";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Text } from "@/components/ui/text";
import { Section } from "../../section";

export function BrandLogoDemo() {
  return (
    <Section title="品牌标志">
      {/* 关于页最上面的写法 */}
      <View className="items-center gap-3 pb-2 pt-4">
        <BrandLogo />
        <View className="items-center">
          <Text className="text-ui-2xl font-bold text-ui-text-primary">应用名称</Text>
          <Text className="text-ui-md text-ui-text-secondary">版本 2.4.0</Text>
        </View>
      </View>
    </Section>
  );
}
