import { ImageFill } from "@ui/mobile-soft/image-fill";
import { PressLayer } from "@ui/mobile-soft/press-layer";
import { type ImageSourcePropType, Pressable } from "react-native";

// 这个应用里轮播的一页：一张铺满的图，能点开。放进组件库 Carousel 的 children

export type PictureSlideProps = {
  /** 传 null 表示还没拿到地址，显示占位 */
  image: ImageSourcePropType | null;
  onPress?: () => void;
};

/** 轮播里的一张图 PictureSlide */
export function PictureSlide({ image, onPress }: PictureSlideProps) {
  if (!onPress) return <ImageFill source={image} />;
  return (
    <Pressable onPress={onPress} className="flex-1">
      {({ pressed }) => (
        <>
          <ImageFill source={image} />
          {/* 图片会盖住底下的，所以放在后面 */}
          <PressLayer pressed={pressed} />
        </>
      )}
    </Pressable>
  );
}
