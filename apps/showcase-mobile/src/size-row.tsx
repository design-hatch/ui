import { Children, type ReactNode } from "react";
import { View } from "react-native";
import { Text } from "@/components/ui/text";

/** 按尺寸排开的一行：左边是这一行的名字，后面每格等宽，上下几行的格子对齐 */
export function SizeRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View className="flex-row items-center gap-2">
      <Text className="w-10 text-ui-xs text-ui-text-secondary">{label}</Text>
      {Children.map(children, (child) => (
        <View className="flex-1 items-center">{child}</View>
      ))}
    </View>
  );
}

/** 表头：每格写上尺寸 */
export function SizeHeader({ sizes }: { sizes: readonly number[] }) {
  return (
    <SizeRow label="尺寸">
      {sizes.map((size) => (
        <Text key={size} className="text-ui-xs text-ui-text-secondary">
          {size}
        </Text>
      ))}
    </SizeRow>
  );
}
