import { type ImageSourcePropType, Pressable, View } from "react-native";
import { ImageFill } from "@/components/ui/image-fill";
import { cx, type IconComponent, useColor } from "@/components/ui/lib";
import { PressLayer } from "@/components/ui/press-layer";
import { Tag } from "@/components/ui/tag";
import { Text } from "@/components/ui/text";

export type CardProps = {
  title: string;
  /** 一两句话，最多显示两行 */
  description?: string;
  /** 传了就是上图下文，图铺满卡片上边。传 null 表示还没拿到地址，显示占位 */
  image?: ImageSourcePropType | null;
  /** 图片的高度。一行放两张卡片时用 132 */
  imageHeight?: number;
  /** 标题上面的分类 */
  tag?: string;
  /** 左下角的小字，例如“3 天前” */
  meta?: string;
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
  /** 只用来排布，例如 flex-1 */
  className?: string;
  testID?: string;
};

/** 卡片 Card：以图片为主、一屏只看两三条时用。整张卡片是一个点击目标 */
export function Card({
  title,
  description,
  image,
  imageHeight = 172,
  tag,
  meta,
  action,
  onPress,
  selected = false,
  className,
  testID,
}: CardProps) {
  const content = (pressed: boolean) => (
    <View className="overflow-hidden rounded-ui-2xl">
      <PressLayer pressed={pressed} />
      {image !== undefined && (
        <View style={{ height: imageHeight }}>
          <ImageFill source={image} />
        </View>
      )}
      <View className={cx("gap-1 px-4 pb-4", image === undefined ? "pt-4" : "pt-3")}>
        {tag && <Tag label={tag} tone="brand" />}
        <Text className="text-ui-lg font-semibold text-ui-text-primary">{title}</Text>
        {description !== undefined && (
          <Text numberOfLines={2} className="text-ui-md text-ui-text-secondary">
            {description}
          </Text>
        )}
        {(meta !== undefined || action) && (
          // 右边给操作图标让出位置
          <View className={cx("min-h-6 justify-center pt-1", action && "pr-7")}>
            <Text className="text-ui-xs text-ui-text-secondary">{meta}</Text>
          </View>
        )}
      </View>
      {/* 描边画在最上面，盖住图片的边 */}
      <View
        pointerEvents="none"
        className={cx(
          "absolute inset-0 rounded-ui-2xl border-2 border-ui-border-selected transition-opacity duration-100",
          selected ? "opacity-100" : "opacity-0",
        )}
      />
    </View>
  );

  // 图片只是配图，念出来的只有文字
  const spoken = [tag, title, description, meta].filter(Boolean).join("，");
  return (
    // 影子和裁切不能放在同一层，否则 iOS 上影子会被裁掉
    <View className={cx("rounded-ui-2xl bg-ui-bg-surface shadow-ui-sm", className)}>
      {onPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={spoken}
          accessibilityState={{ selected }}
          onPress={onPress}
          testID={testID}
        >
          {({ pressed }) => content(pressed)}
        </Pressable>
      ) : (
        <View
          accessible
          accessibilityLabel={spoken}
          accessibilityState={{ selected }}
          testID={testID}
        >
          {content(false)}
        </View>
      )}
      {/* 和卡片并列，不放在里面：读屏会把可点的卡片念成一整块，里面的操作就点不到了 */}
      {action && <CardAction {...action} />}
    </View>
  );
}

function CardAction({ icon: Icon, label, onPress }: NonNullable<CardProps["action"]>) {
  const color = useColor("text-secondary");
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      // 图标是 20，点按区域扩大到 48
      hitSlop={14}
      onPress={onPress}
      className="absolute bottom-4 right-4"
    >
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
