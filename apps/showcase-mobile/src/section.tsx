import type { ReactNode } from "react";
import { View } from "react-native";
import { Text } from "@ui/mobile-soft/text";

/** 一个组件的示例：标题加若干状态 */
export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-3">
      <Text className="text-soft-xl font-semibold text-soft-text-primary">{title}</Text>
      {children}
    </View>
  );
}
