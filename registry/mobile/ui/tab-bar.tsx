import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FloatingBar } from "@/components/ui/floating-bar";
import { cx, type IconComponent, useColor } from "@/components/ui/lib";
import { Text } from "@/components/ui/text";
import { type Unread, UnreadBadge } from "@/components/ui/unread-badge";

export type TabBarItem<Value extends string = string> = {
  value: Value;
  /** 始终显示，尽量两个字 */
  label: string;
  icon: IconComponent;
  /** 未读：数字显示条数，true 只显示圆点 */
  unread?: Unread;
};

export type TabBarProps<Value extends string> = {
  /** 3 到 5 个一级入口 */
  items: readonly TabBarItem<Value>[];
  value: Value;
  onValueChange?: (value: Value) => void;
  /** 再点一次当前这一项，用来回到顶部 */
  onReselect?: (value: Value) => void;
  /** 只用来排布。悬浮在内容上方：absolute inset-x-0 bottom-0 */
  className?: string;
  testID?: string;
};

/** 底部标签栏 TabBar：切换一级页面。悬浮在内容上方，自己让出底部安全区；最后一条内容要停在它上方 16 */
export function TabBar<Value extends string>({
  items,
  value,
  onValueChange,
  onReselect,
  className,
  testID,
}: TabBarProps<Value>) {
  const insets = useSafeAreaInsets();
  return (
    <View
      testID={testID}
      // 两边和下面的空处留给内容
      pointerEvents="box-none"
      // 没有底部安全区的机型，离屏幕底部也留 16
      style={{ paddingBottom: Math.max(insets.bottom, 8) }}
      className={className}
    >
      <View pointerEvents="box-none" className="px-4 pb-2">
        <FloatingBar>
          {items.map((item) => {
            const selected = item.value === value;
            return (
              <Item
                key={item.value}
                {...item}
                selected={selected}
                onPress={() => (selected ? onReselect?.(value) : onValueChange?.(item.value))}
              />
            );
          })}
        </FloatingBar>
      </View>
    </View>
  );
}

function Item({
  label,
  icon: Icon,
  unread,
  selected,
  onPress,
}: TabBarItem & { selected: boolean; onPress: () => void }) {
  const iconColor = useColor(selected ? "brand-text" : "text-secondary");
  return (
    <Pressable
      // 不用 tab：iOS 上读屏念不出它能点
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      className="flex-1"
    >
      <View
        // 没有底色的 View 在 Android 上会被省掉，后来变成有底色的样式时圆角会丢
        collapsable={false}
        className={cx(
          "min-h-13 items-center justify-center gap-0.5 rounded-ui-full transition-colors duration-100",
          selected && "bg-ui-brand-muted",
        )}
      >
        <View className="h-[26px] items-center justify-center">
          <Icon size={24} color={iconColor} />
        </View>
        <Text
          numberOfLines={1}
          className={cx(
            "text-ui-2xs transition-colors duration-100",
            selected ? "font-semibold text-ui-brand-text" : "font-medium text-ui-text-secondary",
          )}
        >
          {label}
        </Text>
        {unread ? (
          // 选中时描一圈 2 的底色，把标记和图标分开
          <View
            collapsable={false}
            className={cx(
              "absolute left-1/2 rounded-ui-full p-0.5",
              unread === true ? "top-1 ml-1.5" : "-top-0.5 ml-0.5",
              selected && "bg-ui-brand-muted",
            )}
          >
            <UnreadBadge unread={unread} />
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}
