import { Image, type ImageSourcePropType, View } from "react-native";
import { ImageIcon } from "@/components/ui/icons";
import { cx, useColor } from "@/components/ui/lib";

/** 条目左边的方图，图文列表项和图文卡片共用。没有图片时显示占位 */
export function Photo({
  source,
  size,
  disabled = false,
}: {
  source: ImageSourcePropType | null;
  size: number;
  disabled?: boolean;
}) {
  const color = useColor("text-tertiary");
  return (
    <View
      className={cx(
        "items-center justify-center overflow-hidden rounded-ui-lg bg-ui-bg-sunken",
        disabled && "opacity-50",
      )}
      style={{ width: size, height: size }}
    >
      {source ? (
        <Image source={source} style={{ width: size, height: size }} />
      ) : (
        <ImageIcon size={24} color={color} />
      )}
    </View>
  );
}
