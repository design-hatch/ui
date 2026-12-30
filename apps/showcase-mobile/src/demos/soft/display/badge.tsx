import type { ReactNode } from "react";
import { View } from "react-native";
import { Avatar } from "@ui/mobile-soft/avatar";
import { Badge } from "@ui/mobile-soft/badge";
import { Text } from "@ui/mobile-soft/text";
import { Section } from "../../../section";

function Cell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View className="w-16 gap-2">
      <Text className="text-soft-xs text-soft-text-secondary">{label}</Text>
      {/* 圆点比数字矮，放在一样高的格子里上下居中 */}
      <View className="h-[18px] justify-center">{children}</View>
    </View>
  );
}

export function BadgeDemo() {
  return (
    <Section title="徽标">
      <View className="flex-row">
        <Cell label="数字">
          <Badge count={3} />
        </Cell>
        <Cell label="圆点">
          <Badge />
        </Cell>
        <Cell label="超出">
          <Badge count={120} />
        </Cell>
        <Cell label="文字">
          <Badge text="新" />
        </Cell>
      </View>
      {/* 放在头像右上角 */}
      <View className="flex-row gap-6">
        <View>
          <Avatar name="张三" />
          <Badge count={3} accessibilityLabel="3 条未读" className="absolute -right-1 -top-1" />
        </View>
        <View>
          <Avatar />
          <Badge accessibilityLabel="有新内容" className="absolute right-0 top-0" />
        </View>
      </View>
    </Section>
  );
}
