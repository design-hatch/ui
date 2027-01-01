import { usePressable } from "@ui/base-native/pressable";
import { Card, type CardProps } from "@ui/mobile-soft/card";
import { ImageFill } from "@ui/mobile-soft/image-fill";
import { type IconComponent, useColor } from "@ui/mobile-soft/lib";
import { Tag } from "@ui/mobile-soft/tag";
import { Text } from "@ui/mobile-soft/text";
import { type ImageSourcePropType, Pressable, View } from "react-native";

// 这个应用里以图片为主的卡片，用组件库的 Card 拼的：上边一张图，下面分类、标题、说明和一行小字。
// 组件库的 Card 只是一块能放东西的面板，放什么由应用定

export type PictureCardProps = Pick<CardProps, "onPress" | "selected" | "className" | "testID"> & {
  /** 传了就是上图下文，图铺满卡片上边。传 null 表示还没拿到地址，显示占位 */
  image?: ImageSourcePropType | null;
  /** 图片的高度。一行放两张卡片时用 132 */
  imageHeight?: number;
  title: string;
  /** 一两句话，最多显示两行 */
  description?: string;
  /** 标题上面的分类 */
  tag?: string;
  /** 左下角的小字，例如“3 天前” */
  meta?: string;
  /** 右下角的一个操作，例如收藏。一张卡片最多一个 */
  action?: CornerActionProps;
};

/** 图文卡片：一屏只看两三条时用。整张卡片是一个点击目标 */
export function PictureCard({
  image,
  imageHeight = 172,
  title,
  description,
  tag,
  meta,
  action,
  ...card
}: PictureCardProps) {
  // 图片只是配图，念出来的只有文字
  const spoken = [tag, title, description, meta].filter(Boolean).join("，");
  return (
    <Card
      {...card}
      accessibilityLabel={spoken}
      header={
        image !== undefined ? (
          <View style={{ height: imageHeight }}>
            <ImageFill source={image} />
          </View>
        ) : undefined
      }
      footer={
        meta !== undefined ? (
          <Text className="flex-1 text-soft-xs text-soft-text-secondary">{meta}</Text>
        ) : undefined
      }
      actions={action && <CornerAction {...action} />}
    >
      {tag && <Tag label={tag} tone="brand" />}
      <Text className="text-soft-lg font-soft-semibold text-soft-text-primary">{title}</Text>
      {description !== undefined && (
        <Text numberOfLines={2} className="text-soft-md text-soft-text-secondary">
          {description}
        </Text>
      )}
    </Card>
  );
}

export type CornerActionProps = {
  icon: IconComponent;
  /** 读屏念的名称 */
  label: string;
  onPress: () => void;
};

/** 卡片右下角的一个图标：比图标按钮浅一档，占 32，点按区域补到 48。放进 Card 的 actions */
export function CornerAction({ icon: Icon, label, onPress }: CornerActionProps) {
  const color = useColor("text-secondary");
  const { props } = usePressable({ onPress, label });
  return (
    <Pressable {...props} className="h-8 w-8 items-center justify-center">
      {({ pressed }) => (
        <View
          className={`transition-opacity duration-100 ${pressed ? "opacity-60" : "opacity-100"}`}
        >
          <Icon size={20} color={color} />
        </View>
      )}
    </Pressable>
  );
}
