import { View } from "react-native";
import { Link } from "@ui/mobile-soft/link";
import { Text } from "@ui/mobile-soft/text";
import { Section } from "../../../section";

export function LinkDemo() {
  return (
    <Section title="链接">
      <View className="flex-row items-center gap-8">
        <Link label="查看详情" onPress={() => {}} testID="link" />
        <Link label="查看详情" external onPress={() => {}} />
        <Link label="查看详情" disabled />
      </View>
      <View className="flex-row items-center gap-1">
        <Text className="text-soft-md text-soft-text-secondary">还没有账号？</Text>
        <Link label="注册" size="md" onPress={() => {}} />
      </View>
      <Text className="text-soft-md text-soft-text-primary">
        一段文字超过一行时会换行，里面的链接写成 inline，例如我已阅读并同意
        <Link inline label="用户协议" onPress={() => {}} />和
        <Link inline label="隐私政策" onPress={() => {}} />，
        <Link inline label="不能点的链接" disabled />
        也一样。
      </Text>
    </Section>
  );
}
