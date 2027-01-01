import { Text } from "@ui/mobile-soft/text";
import type { ReactNode } from "react";
import { View } from "react-native";

// 这个应用里筛选面板的一个条件：小标题加一排筛选标签

/** 一个条件 ChipGroup：小标题下面一排 Chip，放不下就换行 */
export function ChipGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-3">
      <Text className="text-soft-lg font-soft-semibold text-soft-text-primary">{title}</Text>
      <View className="flex-row flex-wrap gap-2">{children}</View>
    </View>
  );
}
