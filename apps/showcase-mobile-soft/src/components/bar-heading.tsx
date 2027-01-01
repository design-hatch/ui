import { Text } from "@ui/mobile-soft/text";
import type { ReactNode } from "react";
import { View } from "react-native";

// 这个应用里对话页的标题：放进组件库 TopBar 的 title。TopBar 的中间放什么都行，这只是其中一种

export type BarHeadingProps = {
  title: string;
  /** 标题下面的一行，例如对方在不在线、共几个人 */
  description?: string;
  /** 标题左边的，例如头像。旁边写了名字，读屏念不念它由使用方决定 */
  leading?: ReactNode;
};

/** 左边一个头像或图标，右边标题和一行说明 */
export function BarHeading({ title, description, leading }: BarHeadingProps) {
  return (
    <View className="flex-row items-center">
      {leading && <View className="pr-2">{leading}</View>}
      <View className="flex-1">
        <Text
          accessibilityRole="header"
          numberOfLines={1}
          className="text-soft-lg font-soft-semibold text-soft-text-primary"
        >
          {title}
        </Text>
        {description !== undefined && (
          <Text numberOfLines={1} className="text-soft-xs text-soft-text-secondary">
            {description}
          </Text>
        )}
      </View>
    </View>
  );
}
