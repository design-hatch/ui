import type { ReactNode } from "react";
import { type ImageSourcePropType, Pressable, View } from "react-native";
import { usePressable } from "@ui/base-native/pressable";
import { useRowActions } from "@ui/base-native/row-actions";
import { cx } from "../common/lib";
import { Photo } from "../parts/photo";
import { PressLayer } from "../common/press-layer";
import { Tag, type TagTone } from "../display/tag";
import { Text } from "../common/text";

export type PhotoCardFrameProps = {
  /** 传 null 显示占位 */
  image: ImageSourcePropType | null;
  /** 图片右边、靠上的一块，例如标题和说明 */
  children: ReactNode;
  /**
   * 图片右边、贴着图片下沿的一行，几样从左往右排，最矮 24。
   * 按下时底色变深，浅色的小字要跟着深一级才看得清：传函数，参数是按没按着
   */
  footer?: ReactNode | ((pressed: boolean) => ReactNode);
  /** 画出描边，读屏念出选中 */
  selected?: boolean;
  /** 不能点，图片变淡。里面的内容不会跟着变，由传进来的自己处理 */
  disabled?: boolean;
  onPress?: () => void;
  /** 不能点的卡片整张念成一句。里面有按钮时关掉，不然读屏操作不到 */
  readAsOne?: boolean;
  /** 只用来排布，例如 mx-4 */
  className?: string;
  testID?: string;
};

/** 图文卡片的外框 PhotoCardFrame：左边一张方图，右边上下两块自己放内容。常见的样子直接用 PhotoCard */
export function PhotoCardFrame({
  image,
  children,
  footer,
  selected = false,
  disabled = false,
  onPress,
  readAsOne = true,
  className,
  testID,
}: PhotoCardFrameProps) {
  const { props, view, swept } = usePressable({ onPress, disabled, selected, row: true });
  const rowActions = useRowActions();

  const card = (pressed: boolean) => (
    <View className="min-h-32 flex-row gap-3 rounded-soft-2xl bg-soft-bg-surface p-4 shadow-soft-sm">
      {onPress && <PressLayer pressed={pressed} className="rounded-soft-2xl" />}
      <Photo source={image} size={96} disabled={disabled} />
      <View className="flex-1 justify-between gap-2">
        <View>{children}</View>
        {footer && (
          <View className="min-h-6 flex-row items-center gap-2">
            {typeof footer === "function" ? footer(pressed) : footer}
          </View>
        )}
      </View>
      {/* 选中的描边画在里面，内容不会跟着挪 */}
      <View
        pointerEvents="none"
        className={cx(
          "absolute inset-0 rounded-soft-2xl border-2 border-soft-border-selected transition-opacity duration-100",
          selected ? "opacity-100" : "opacity-0",
        )}
      />
    </View>
  );

  if (!onPress) {
    return (
      <View accessible={readAsOne} {...view} {...rowActions} className={className} testID={testID}>
        {card(false)}
      </View>
    );
  }
  return (
    <Pressable {...props} {...rowActions} className={className} testID={testID}>
      {({ pressed }) => card(pressed && !swept)}
    </Pressable>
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
  const { disabled } = frame;
  const secondary = disabled ? "text-soft-text-disabled" : "text-soft-text-secondary";

  // 没有标签时这一行也占一样高，补充信息的位置不变
  const footer = (pressed: boolean) => (
    <>
      {tag !== undefined && (
        <Tag label={tag} tone={tagTone} className={cx("max-w-[50%]", disabled && "opacity-50")} />
      )}
      {meta !== undefined && (
        <Text
          numberOfLines={1}
          className={cx(
            "shrink text-soft-xs transition-colors duration-100",
            // 按下时底色变深，文字也深一级才看得清
            disabled || pressed ? secondary : "text-soft-text-tertiary",
          )}
        >
          {meta}
        </Text>
      )}
    </>
  );

  return (
    <PhotoCardFrame
      {...frame}
      footer={tag !== undefined || meta !== undefined ? footer : undefined}
    >
      <Text
        numberOfLines={1}
        className={cx(
          "text-soft-lg font-soft-semibold",
          disabled ? "text-soft-text-disabled" : "text-soft-text-primary",
        )}
      >
        {title}
      </Text>
      {description !== undefined && (
        <Text numberOfLines={2} className={cx("text-soft-sm", secondary)}>
          {description}
        </Text>
      )}
    </PhotoCardFrame>
  );
}
