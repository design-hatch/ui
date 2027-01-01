import { Children, type ReactNode } from "react";
import { View } from "react-native";
import { Text } from "@ui/mobile-dense/text";

/** 按尺寸排开的一行：左边是这一行的名字，后面每格先占自己的尺寸，剩下的平分，上下几行的格子对齐 */
export function SizeRow({
  label,
  sizes,
  children,
}: {
  label: string;
  sizes: readonly number[];
  children: ReactNode;
}) {
  return (
    <View className="flex-row items-center gap-1">
      <Text className="w-7 text-dense-xs text-dense-text-secondary">{label}</Text>
      {Children.map(children, (child, index) => (
        <View className="shrink grow items-center" style={{ flexBasis: sizes[index] }}>
          {child}
        </View>
      ))}
    </View>
  );
}

/** 表头：每格写上尺寸 */
export function SizeHeader({ sizes }: { sizes: readonly number[] }) {
  return (
    <SizeRow label="尺寸" sizes={sizes}>
      {sizes.map((size) => (
        <Text key={size} className="text-dense-xs text-dense-text-secondary">
          {size}
        </Text>
      ))}
    </SizeRow>
  );
}
