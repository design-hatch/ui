import { cx } from "@ui/mobile-soft/lib";
import { SkeletonBlock, SkeletonGroup } from "@ui/mobile-soft/skeleton";
import type { ReactNode } from "react";
import { View } from "react-native";

// 这个应用里页面首次加载时的骨架屏，用组件库的 SkeletonGroup 和 SkeletonBlock 照着真实内容拼的

export type SkeletonType = "text" | "list" | "card" | "grid" | "detail";

/** 列表每一行标题和说明的宽度，长短不一才像真实内容 */
const ROWS = [
  ["w-35", "w-55"],
  ["w-45", "w-50"],
  ["w-30", "w-60"],
] as const;

const SHAPES: Record<SkeletonType, ReactNode> = {
  text: (
    <View className="gap-3">
      <SkeletonBlock className="h-5 w-40 rounded-soft-sm" />
      <SkeletonBlock className="h-3.5 rounded-soft-sm" />
      <SkeletonBlock className="h-3.5 rounded-soft-sm" />
      <SkeletonBlock className="h-3.5 w-55 rounded-soft-sm" />
    </View>
  ),
  list: (
    <View className="gap-4">
      {ROWS.map(([title, description]) => (
        <View key={title} className="flex-row items-center gap-3">
          <SkeletonBlock className="h-10 w-10 rounded-soft-full" />
          <View className="flex-1 gap-2">
            <SkeletonBlock className={cx("h-4 rounded-soft-sm", title)} />
            <SkeletonBlock className={cx("h-3 rounded-soft-sm", description)} />
          </View>
        </View>
      ))}
    </View>
  ),
  card: (
    <View className="gap-4">
      <SkeletonBlock className="h-40 rounded-soft-2xl" />
      <SkeletonBlock className="h-4.5 w-50 rounded-soft-sm" />
      <SkeletonBlock className="h-3.5 rounded-soft-sm" />
    </View>
  ),
  grid: (
    <View className="gap-4">
      {[0, 1].map((row) => (
        <View key={row} className="flex-row gap-3">
          <SkeletonBlock className="h-26 flex-1 rounded-soft-2xl" />
          <SkeletonBlock className="h-26 flex-1 rounded-soft-2xl" />
        </View>
      ))}
    </View>
  ),
  // 照带头图的详情页：正文的圆角往上盖住图的一截
  detail: (
    <View>
      <SkeletonBlock className="h-80" />
      <View className="-mt-6 gap-6 rounded-t-soft-3xl bg-soft-bg-page px-4 pt-5">
        <View className="gap-3">
          <View className="flex-row gap-2">
            <SkeletonBlock className="h-6 w-10 rounded-soft-full" />
            <SkeletonBlock className="h-6 w-10 rounded-soft-full" />
          </View>
          <SkeletonBlock className="h-8 w-60 rounded-soft-sm" />
          <SkeletonBlock className="h-60 rounded-soft-2xl" />
        </View>
        <View className="gap-3">
          <SkeletonBlock className="h-5 w-20 rounded-soft-sm" />
          <SkeletonBlock className="h-3.5 rounded-soft-sm" />
          <SkeletonBlock className="h-3.5 rounded-soft-sm" />
          <SkeletonBlock className="h-3.5 w-55 rounded-soft-sm" />
        </View>
      </View>
    </View>
  ),
};

/** 一种页面的骨架屏。detail 自带头图和左右留白，外面不要再留边，顶部栏盖在它上面 */
export function Skeleton({ type, className }: { type: SkeletonType; className?: string }) {
  return <SkeletonGroup className={className}>{SHAPES[type]}</SkeletonGroup>;
}
