import type { ReactNode } from "react";
import { type ImageSourcePropType, Pressable, View } from "react-native";
import { usePressable } from "@ui/base-native/pressable";
import { ImageFill } from "../common/image-fill";
import { cx, type IconComponent, useColor } from "../common/lib";
import { PressLayer } from "../common/press-layer";
import { Tag } from "./tag";
import { Text } from "../common/text";

export type CardFrameProps = {
  /** 传了就是上图下文，图铺满卡片上边。传 null 表示还没拿到地址，显示占位 */
  image?: ImageSourcePropType | null;
  /** 图片的高度。一行放两张卡片时用 132 */
  imageHeight?: number;
  /** 图片下面的内容，例如分类、标题和说明，从上往下排，间隔 4 */
  children: ReactNode;
  /** 最下面的一行，从左往右排，最矮 24。有 action 时右边给它让出位置 */
  footer?: ReactNode;
  /** 右下角的一个操作，例如收藏。一张卡片最多一个 */
  action?: {
    icon: IconComponent;
    /** 读屏念的名称 */
    label: string;
    onPress: () => void;
  };
  /** 点整张卡片时调用。不传就只展示，不能点 */
  onPress?: () => void;
  selected?: boolean;
  /** 读屏念整张卡片的话。不传就念里面的文字 */
  accessibilityLabel?: string;
  /** 只用来排布，例如 flex-1 */
  className?: string;
  testID?: string;
};

/** 卡片的外框 CardFrame：上图下内容，里面放什么自己定。常见的样子直接用 Card */
export function CardFrame({
  image,
  imageHeight = 172,
  children,
  footer,
  action,
  onPress,
  selected = false,
  accessibilityLabel,
  className,
  testID,
}: CardFrameProps) {
  const { props, view } = usePressable({ onPress, selected, label: accessibilityLabel });

  const content = (pressed: boolean) => (
    <View className="overflow-hidden rounded-soft-2xl">
      <PressLayer pressed={pressed} />
      {image !== undefined && (
        <View style={{ height: imageHeight }}>
          <ImageFill source={image} />
        </View>
      )}
      <View className={cx("gap-1 px-4 pb-4", image === undefined ? "pt-4" : "pt-3")}>
        {children}
        {(footer || action) && (
          // 右边给操作图标让出位置
          <View className={cx("min-h-6 flex-row items-center gap-2 pt-1", action && "pr-7")}>
            {footer}
          </View>
        )}
      </View>
      {/* 描边画在最上面，盖住图片的边 */}
      <View
        pointerEvents="none"
        className={cx(
          "absolute inset-0 rounded-soft-2xl border-2 border-soft-border-selected transition-opacity duration-100",
          selected ? "opacity-100" : "opacity-0",
        )}
      />
    </View>
  );

  return (
    // 影子和裁切不能放在同一层，否则 iOS 上影子会被裁掉
    <View className={cx("rounded-soft-2xl bg-soft-bg-surface shadow-soft-sm", className)}>
      {onPress ? (
        <Pressable {...props} testID={testID}>
          {({ pressed }) => content(pressed)}
        </Pressable>
      ) : (
        <View accessible {...view} testID={testID}>
          {content(false)}
        </View>
      )}
      {/* 和卡片并列，不放在里面：读屏会把可点的卡片念成一整块，里面的操作就点不到了 */}
      {action && <CardAction {...action} />}
    </View>
  );
}

export type CardProps = Omit<CardFrameProps, "children" | "footer" | "accessibilityLabel"> & {
  title: string;
  /** 一两句话，最多显示两行 */
  description?: string;
  /** 标题上面的分类 */
  tag?: string;
  /** 左下角的小字，例如“3 天前” */
  meta?: string;
};

/**
 * 卡片 Card：以图片为主、一屏只看两三条时用。整张卡片是一个点击目标。
 * 要放别的内容用 CardFrame 拼
 */
export function Card({ title, description, tag, meta, ...frame }: CardProps) {
  // 图片只是配图，念出来的只有文字
  const spoken = [tag, title, description, meta].filter(Boolean).join("，");
  return (
    <CardFrame
      {...frame}
      accessibilityLabel={spoken}
      footer={
        meta !== undefined ? (
          <Text className="flex-1 text-soft-xs text-soft-text-secondary">{meta}</Text>
        ) : undefined
      }
    >
      {tag && <Tag label={tag} tone="brand" />}
      <Text className="text-soft-lg font-soft-semibold text-soft-text-primary">{title}</Text>
      {description !== undefined && (
        <Text numberOfLines={2} className="text-soft-md text-soft-text-secondary">
          {description}
        </Text>
      )}
    </CardFrame>
  );
}

function CardAction({ icon: Icon, label, onPress }: NonNullable<CardFrameProps["action"]>) {
  const color = useColor("text-secondary");
  // 图标是 20，点按区域按量到的高度补到 48
  const { props } = usePressable({ onPress, label });
  return (
    <Pressable {...props} className="absolute bottom-4 right-4">
      {({ pressed }) => (
        <View
          className={cx("transition-opacity duration-100", pressed ? "opacity-60" : "opacity-100")}
        >
          <Icon size={20} color={color} />
        </View>
      )}
    </Pressable>
  );
}
