import { View } from "react-native";
import { Text } from "../common/text";

export type DividerProps =
  | {
      /**
       * 左边缩进多少，默认 0，从边上开始。列表里要从文字开始：前面没有东西是 16；
       * 有东西再加上它的宽度和 12 的间隔，例如 22 的图标是 50
       */
      inset?: number;
      /** 传了 inset 就不能传 */
      label?: undefined;
    }
  | {
      /** 线中间的文字，用于切换方式，例如“或” */
      label: string;
      /** 传了 label 就不能传，线从边上开始 */
      inset?: undefined;
    };

/** 分割线 Divider */
export function Divider({ inset = 0, label }: DividerProps) {
  if (label === undefined) {
    return <View className="h-px bg-soft-border-default" style={{ marginLeft: inset }} />;
  }
  return (
    <View className="flex-row items-center gap-3">
      <View className="h-px flex-1 bg-soft-border-default" />
      <Text className="shrink text-center text-soft-sm text-soft-text-secondary">{label}</Text>
      <View className="h-px flex-1 bg-soft-border-default" />
    </View>
  );
}
