import { View } from "react-native";
import { SkeletonBlock, SkeletonGroup } from "@ui/mobile/skeleton";
import { Text } from "@ui/mobile/text";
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
      <Text className="text-ui-xs text-ui-text-secondary">
        外框 SkeletonGroup 里放几个色块 SkeletonBlock，照着真实内容排
      </Text>
      <SkeletonGroup className="rounded-ui-2xl bg-ui-bg-surface p-3 shadow-ui-sm">
        <View className="flex-row items-center gap-3">
          <SkeletonBlock className="h-16 w-16 rounded-ui-lg" />
          <View className="flex-1 gap-2">
            <SkeletonBlock className="h-4 w-35 rounded-ui-sm" />
            <SkeletonBlock className="h-3 w-50 rounded-ui-sm" />
          </View>
        </View>
      </SkeletonGroup>
      <Text className="text-ui-xs text-ui-text-secondary">
        下面几种是这个应用自己拼好的，源码在 src/components/skeletons.tsx
      </Text>
      {TYPES.map(([type, label]) => (
        <View key={type} className="gap-2">
          <Text className="text-ui-xs text-ui-text-secondary">{label}</Text>
          <Skeleton type={type} />
        </View>
      ))}
      <Text className="text-ui-xs text-ui-text-secondary">详情，铺满整页</Text>
      <Skeleton type="detail" className="-mx-4" />
    </Section>
  );
}
