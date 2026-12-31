import type { ReactNode } from "react";
import { type ImageSourcePropType, Pressable, View } from "react-native";
import { usePressable } from "@ui/base-native/pressable";
import { useRowActions } from "@ui/base-native/row-actions";
import { CheckIcon } from "../common/icons";
import { cx, useColor } from "../common/lib";
import { Photo } from "../parts/photo";
import { PressLayer } from "../common/press-layer";
import { Tag, type TagTone } from "../display/tag";
import { Text } from "../common/text";

export type PhotoRowProps = {
  /** 传 null 显示占位 */
  image: ImageSourcePropType | null;
  /**
   * 图片右边，占满剩下的宽度，几样从上往下排。
   * 按下时底色变深，浅色的小字要跟着深一级才看得清：传函数，参数是按没按着
   */
  children: ReactNode | ((pressed: boolean) => ReactNode);
  /** 最右边，例如价格、按钮。不包一层 */
  trailing?: ReactNode;
  /** 读屏念出选中。不铺底色，对勾由 trailing 画 */
  selected?: boolean;
  /** 不能点，图片变淡。里面的内容不会跟着变，由传进来的自己处理 */
  disabled?: boolean;
  onPress?: () => void;
  /** 不能点的行整行念成一句。右边有内容时默认分开念，不然读屏操作不到按钮；只是文字、图标时打开 */
  readAsOne?: boolean;
  testID?: string;
};

/**
 * 图文列表行 PhotoRow：左边一张方图，右边自己放内容。常见的样子直接用 PhotoItem。
 * 自己没有底色，要放进 FlatList 或 ListGroup，中间用 inset-image 的分割线
 */
export function PhotoRow({
  image,
  children,
  trailing,
  selected = false,
  disabled = false,
  onPress,
  readAsOne = !trailing,
  testID,
}: PhotoRowProps) {
  const { props, view, swept } = usePressable({ onPress, disabled, selected, row: true });
  const rowActions = useRowActions();

  const row = (pressed: boolean) => (
    <View className="min-h-26 flex-row items-center gap-3 p-4">
      {onPress && <PressLayer pressed={pressed} />}
      <Photo source={image} size={72} disabled={disabled} />
      <View className="flex-1 gap-1">
        {typeof children === "function" ? children(pressed) : children}
      </View>
      {trailing}
    </View>
  );

  if (!onPress) {
    return (
      <View accessible={readAsOne} {...view} {...rowActions} testID={testID}>
        {row(false)}
      </View>
    );
  }
  return (
    <Pressable {...props} {...rowActions} testID={testID}>
      {({ pressed }) => row(pressed && !swept)}
    </Pressable>
  );
}

export type PhotoItemProps = Pick<
  PhotoRowProps,
  "image" | "selected" | "disabled" | "onPress" | "testID"
> & {
  title: string;
  /** 标题右边的状态标签，例如“名额少” */
  tag?: string;
  tagTone?: TagTone;
  /** 只显示一行，写不下时改用图文卡片 */
  description?: string;
  /** 最下面的补充信息，例如时间 */
  meta?: string;
};

/**
 * 图文列表项 PhotoItem：带一张方图的条目，用来快速扫过很多条。要放别的内容用 PhotoRow 拼。
 * 自己没有底色，要放进 FlatList 或 ListGroup，中间用 inset-image 的分割线
 */
export function PhotoItem({
  title,
  tag,
  tagTone = "brand",
  description,
  meta,
  ...row
}: PhotoItemProps) {
  const { selected, disabled } = row;
  const checkColor = useColor("brand-text");
  const secondary = disabled ? "text-soft-text-disabled" : "text-soft-text-secondary";

  return (
    <PhotoRow {...row} trailing={selected && <CheckIcon size={20} color={checkColor} />} readAsOne>
      {(pressed) => (
        <>
          <View className="flex-row items-center gap-2">
            <Text
              numberOfLines={1}
              className={cx(
                "flex-1 text-soft-lg font-soft-semibold",
                disabled ? "text-soft-text-disabled" : "text-soft-text-primary",
              )}
            >
              {title}
            </Text>
            {tag !== undefined && (
              <Tag
                label={tag}
                tone={tagTone}
                className={cx("max-w-[50%]", disabled && "opacity-50")}
              />
            )}
          </View>
          {description !== undefined && (
            <Text numberOfLines={1} className={cx("text-soft-sm", secondary)}>
              {description}
            </Text>
          )}
          {meta !== undefined && (
            <Text
              numberOfLines={1}
              className={cx(
                "text-soft-xs transition-colors duration-100",
                // 按下时底色变深，文字也深一级才看得清
                disabled || pressed ? secondary : "text-soft-text-tertiary",
              )}
            >
              {meta}
            </Text>
          )}
        </>
      )}
    </PhotoRow>
  );
}
