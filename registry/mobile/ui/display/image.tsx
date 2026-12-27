import { View } from "react-native";
import { ImageFill, type ImageFillProps } from "@/components/ui/image-fill";
import { cx } from "@/components/ui/lib";

export type ImageRatio = "1:1" | "4:3" | "16:9";

const RATIOS: Record<ImageRatio, string> = {
  "1:1": "aspect-square",
  "4:3": "aspect-[4/3]",
  "16:9": "aspect-video",
};

export type ImageProps = ImageFillProps & {
  /** 宽和高的比例。先按它占好位置，加载完不会跳动 */
  ratio?: ImageRatio;
  /** 只用来排布和定宽度，例如 w-40、flex-1；高度按比例算。默认和父级一样宽 */
  className?: string;
};

/** 图片 Image：加载中显示占位，加载失败时可以点按重试 */
export function Image({ ratio = "4:3", className, ...image }: ImageProps) {
  return (
    <View className={cx("overflow-hidden rounded-ui-xl", RATIOS[ratio], className)}>
      <ImageFill {...image} />
    </View>
  );
}
