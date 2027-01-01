import { View } from "react-native";
import { SkeletonBlock, SkeletonGroup } from "@ui/mobile-soft/skeleton";
import { Text } from "@ui/mobile-soft/text";
import { Skeleton, type SkeletonType } from "../../components/skeletons";
import { Section } from "../../section";

const TYPES: [SkeletonType, string][] = [
  ["text", "文字"],
  ["list", "列表"],
  ["card", "卡片"],
  ["grid", "宫格"],
];

export function SkeletonDemo() {
  return (
    <Section title="骨架屏">
      <Text className="text-soft-xs text-soft-text-secondary">
        外框 SkeletonGroup 里放几个色块 SkeletonBlock，照着真实内容排
      </Text>
      <SkeletonGroup className="rounded-soft-2xl bg-soft-bg-surface p-3 shadow-soft-sm">
        <View className="flex-row items-center gap-3">
          <SkeletonBlock className="h-16 w-16 rounded-soft-lg" />
          <View className="flex-1 gap-2">
            <SkeletonBlock className="h-4 w-35 rounded-soft-sm" />
            <SkeletonBlock className="h-3 w-50 rounded-soft-sm" />
          </View>
        </View>
      </SkeletonGroup>
      <Text className="text-soft-xs text-soft-text-secondary">
        下面几种是这个应用自己拼好的，源码在 src/components/skeletons.tsx
      </Text>
      {TYPES.map(([type, label]) => (
        <View key={type} className="gap-2">
          <Text className="text-soft-xs text-soft-text-secondary">{label}</Text>
          <Skeleton type={type} />
        </View>
      ))}
      <Text className="text-soft-xs text-soft-text-secondary">详情，铺满整页</Text>
      <Skeleton type="detail" className="-mx-4" />
    </Section>
  );
}
