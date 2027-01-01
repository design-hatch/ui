import { type ImageSourcePropType, View } from "react-native";
import { CheckIcon } from "@ui/mobile-soft/icons";
import { cx, useColor } from "@ui/mobile-soft/lib";
import { ListRow, type ListRowProps } from "@ui/mobile-soft/list";
import { Tag, type TagTone } from "@ui/mobile-soft/tag";
import { Text } from "@ui/mobile-soft/text";
import { Photo } from "./photo";

// 这个应用里带一张方图的列表项，用组件库的 ListRow 拼的：ListRow 管按下、禁用、读屏和左滑长按，
// 这里只定行高、留白和里面放什么

export type PhotoRowProps = Pick<
  ListRowProps,
  "children" | "trailing" | "selected" | "disabled" | "onPress" | "readAsOne" | "testID"
> & {
  /** 传 null 显示占位 */
  image: ImageSourcePropType | null;
};

/**
 * 图文列表行 PhotoRow：左边一张方图，右边自己放内容。常见的样子直接用 PhotoItem。
 * 自己没有底色，要放进 FlatList 或 ListGroup，中间的分割线缩进 100
 */
export function PhotoRow({ image, ...row }: PhotoRowProps) {
  return (
    <ListRow
      {...row}
      leading={<Photo source={image} size={72} />}
      // 比普通的行高，四周都留 16，里面几行字隔 4
      classNames={{ box: "min-h-26 p-4", content: "gap-1" }}
    />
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
 * 自己没有底色，要放进 FlatList 或 ListGroup，中间的分割线缩进 100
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
  return (
    <PhotoRow {...row} trailing={selected ? <Check /> : undefined} readAsOne>
      <View className="flex-row items-center gap-2">
        <Text tone="primary" numberOfLines={1} className="flex-1 text-soft-lg font-soft-semibold">
          {title}
        </Text>
        {tag !== undefined && (
          <Tag label={tag} tone={tagTone} className={cx("max-w-[50%]", disabled && "opacity-50")} />
        )}
      </View>
      {description !== undefined && (
        <Text tone="secondary" numberOfLines={1} className="text-soft-sm">
          {description}
        </Text>
      )}
      {meta !== undefined && (
        // 带 tone 的字，行被按着时自己深一级，禁用时自己变淡
        <Text tone="tertiary" numberOfLines={1} className="text-soft-xs">
          {meta}
        </Text>
      )}
    </PhotoRow>
  );
}

function Check() {
  return <CheckIcon size={20} color={useColor("brand-text")} />;
}
