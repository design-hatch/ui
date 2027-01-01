import { type ImageSourcePropType, View } from "react-native";
import { useDisabled } from "@ui/mobile-soft/environment";
import { ImageIcon } from "@ui/mobile-soft/icons";
import { ImageFill } from "@ui/mobile-soft/image-fill";
import { cx, useColor } from "@ui/mobile-soft/lib";

/**
 * 条目左边的方图，图文列表项和图文卡片共用。没有图片时显示占位；加载不出来时点图重试。
 * 放在禁用的行或卡片里自己变淡：ListRow、Card 会把禁用告诉里面的内容
 */
export function Photo({ source, size }: { source: ImageSourcePropType | null; size: number }) {
  const disabled = useDisabled();
  const color = useColor("text-tertiary");
  return (
    <View
      className={cx("overflow-hidden rounded-soft-lg bg-soft-bg-sunken", disabled && "opacity-50")}
      style={{ width: size, height: size }}
    >
      {source ? (
        <ImageFill source={source} />
      ) : (
        <View className="flex-1 items-center justify-center">
          <ImageIcon size={24} color={color} />
        </View>
      )}
    </View>
  );
}
