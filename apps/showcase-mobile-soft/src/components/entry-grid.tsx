import { Pressable, View } from "react-native";
import { cx, type IconComponent, useColor } from "@ui/mobile-soft/lib";
import { PressLayer } from "@ui/mobile-soft/press-layer";
import { Text } from "@ui/mobile-soft/text";
import { Badge } from "@ui/mobile-soft/badge";

export type EntryItemProps = {
  /** 最多 4 个字 */
  label: string;
  icon: IconComponent;
  onPress?: () => void;
  /** 角标：数字显示条数，true 只显示圆点 */
  unread?: number | boolean;
  disabled?: boolean;
};

export type EntryGridProps = {
  /** 最多两行，更多的收进“全部” */
  items: readonly EntryItemProps[];
  /** 一行几个 */
  columns?: 4 | 5;
  /** 只用来排布 */
  className?: string;
  testID?: string;
};

/** 宫格入口 EntryGrid：一组常用入口，点开进入别的页面 */
export function EntryGrid({ items, columns = 4, className, testID }: EntryGridProps) {
  const rows = Array.from({ length: Math.ceil(items.length / columns) }, (_, row) =>
    items.slice(row * columns, (row + 1) * columns),
  );
  return (
    <View
      testID={testID}
      className={cx(
        "gap-4 rounded-soft-2xl bg-soft-bg-surface px-2 py-4 shadow-soft-sm",
        className,
      )}
    >
      {rows.map((row) => (
        <View key={row[0]?.label} className="flex-row">
          {row.map((item) => (
            <EntryItem key={item.label} {...item} />
          ))}
          {/* 最后一行不满时补上空位，上下才对齐 */}
          {row.length < columns && <View style={{ flex: columns - row.length }} />}
        </View>
      ))}
    </View>
  );
}

/** 宫格里的一项 EntryItem：整格都能点 */
function EntryItem({ label, icon: Icon, onPress, unread, disabled = false }: EntryItemProps) {
  const iconColor = useColor(disabled ? "text-disabled" : "brand-text");
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className="flex-1"
    >
      {({ pressed }) => (
        <View className="items-center gap-1.5">
          <View
            className={cx(
              "h-12 w-12 items-center justify-center rounded-soft-full",
              disabled ? "bg-soft-bg-disabled" : "bg-soft-brand-muted",
            )}
          >
            <PressLayer pressed={pressed} className="rounded-soft-full" />
            <Icon size={24} color={iconColor} />
          </View>
          <Text
            numberOfLines={1}
            className={cx(
              "text-soft-sm",
              disabled ? "text-soft-text-disabled" : "text-soft-text-primary",
            )}
          >
            {label}
          </Text>
          {/* 写在名称后面，读屏先念名称 */}
          {unread ? (
            <Badge
              count={unread === true ? undefined : unread}
              accessibilityLabel={unread === true ? "有新内容" : `${unread} 条未读`}
              className={cx(
                "absolute left-1/2",
                unread === true ? "top-0.5 ml-[13px]" : "-top-[3px] ml-2",
              )}
            />
          ) : null}
        </View>
      )}
    </Pressable>
  );
}
