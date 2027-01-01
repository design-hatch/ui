import type { ReactNode } from "react";
import { type ImageSourcePropType, View } from "react-native";
import { Card, type CardProps } from "@ui/mobile-soft/card";
import { cx } from "@ui/mobile-soft/lib";
import { Tag, type TagTone } from "@ui/mobile-soft/tag";
import { Text } from "@ui/mobile-soft/text";
import { Photo } from "./photo";

// 这个应用里左图右文的卡片，用组件库的 Card 拼的：Card 管底色、圆角、按下、选中和读屏，
// 里面横着排一张方图和两块文字

export type PhotoCardFrameProps = Pick<
  CardProps,
  "selected" | "disabled" | "onPress" | "accessibilityLabel" | "className" | "testID"
> & {
  /** 传 null 显示占位 */
  image: ImageSourcePropType | null;
  /** 图片右边、靠上的一块，例如标题和说明 */
  children: ReactNode;
  /** 图片右边、贴着图片下沿的一行，几样从左往右排，最矮 24。浅色的小字写 tone，按下时自己深一级 */
  footer?: ReactNode;
};

/** 图文卡片的外框 PhotoCardFrame：左边一张方图，右边上下两块自己放内容。常见的样子直接用 PhotoCard */
export function PhotoCardFrame({ image, children, footer, ...card }: PhotoCardFrameProps) {
  return (
    <Card {...card}>
      <View className="flex-row gap-3">
        <Photo source={image} size={96} />
        <View className="flex-1 justify-between gap-2">
          <View>{children}</View>
          {footer !== undefined && (
            <View className="min-h-6 flex-row items-center gap-2">{footer}</View>
          )}
        </View>
      </View>
    </Card>
  );
}

export type PhotoCardProps = Pick<
  PhotoCardFrameProps,
  "image" | "selected" | "disabled" | "onPress" | "className" | "testID"
> & {
  /** 只显示一行 */
  title: string;
  /** 最多两行 */
  description?: string;
  tag?: string;
  tagTone?: TagTone;
  /** 标签右边的补充信息，例如时间 */
  meta?: string;
};

/**
 * 图文卡片 PhotoCard：一条内容一张卡片，要读标题和说明再决定点不点。要放别的内容用 PhotoCardFrame 拼。
 * 卡片之间空 12，不放进 ListGroup
 */
export function PhotoCard({
  title,
  description,
  tag,
  tagTone = "brand",
  meta,
  ...frame
}: PhotoCardProps) {
  const { disabled, onPress } = frame;
  return (
    <PhotoCardFrame
      {...frame}
      // 不能点的卡片整张念成一句；能点的由 Card 念里面的文字
      accessibilityLabel={
        onPress ? undefined : [title, description, tag, meta].filter(Boolean).join("，")
      }
      // 没有标签时这一行也占一样高，补充信息的位置不变
      footer={
        tag !== undefined || meta !== undefined ? (
          <>
            {tag !== undefined && (
              <Tag
                label={tag}
                tone={tagTone}
                className={cx("max-w-[50%]", disabled && "opacity-50")}
              />
            )}
            {meta !== undefined && (
              // 带 tone 的字，卡片被按着时自己深一级，禁用时自己变淡
              <Text tone="tertiary" numberOfLines={1} className="shrink text-soft-xs">
                {meta}
              </Text>
            )}
          </>
        ) : undefined
      }
    >
      <Text tone="primary" numberOfLines={1} className="text-soft-lg font-soft-semibold">
        {title}
      </Text>
      {description !== undefined && (
        <Text tone="secondary" numberOfLines={2} className="text-soft-sm">
          {description}
        </Text>
      )}
    </PhotoCardFrame>
  );
}
