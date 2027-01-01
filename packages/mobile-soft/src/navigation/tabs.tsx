import { usePressable } from "@ui/base-native/pressable";
import { useTabStrip } from "@ui/base-native/tab-strip";
import { type LayoutChangeEvent, Pressable, ScrollView, View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { cx } from "../common/lib";
import { motion } from "../common/motion";
import { Text } from "../common/text";
import { useDisabled } from "../common/environment";

export type TabItem<Value extends string = string> = {
  value: Value;
  label: string;
  /** 名称旁边的数量，要带就每一项都带 */
  count?: number;
  disabled?: boolean;
};

export type TabsProps<Value extends string> = {
  items: readonly TabItem<Value>[];
  value: Value;
  onValueChange?: (value: Value) => void;
  /** fixed 等分宽度，scroll 横向滚动。不传就按数量定：4 项以内等分，更多时滚动 */
  variant?: "fixed" | "scroll";
  /** 只用来排布 */
  className?: string;
  testID?: string;
};

/** 标签页 Tabs：切换同一页面里的平级内容。跟着顶部栏固定时，写在 TopBar 里面 */
export function Tabs<Value extends string>({
  items,
  value,
  onValueChange,
  variant = items.length > 4 ? "scroll" : "fixed",
  className,
  testID,
}: TabsProps<Value>) {
  const scrolls = variant === "scroll";
  const { position, measure, scroller } = useTabStrip({ motion, value, scrolls });
  const slide = useAnimatedStyle(() => ({
    opacity: position.get() < 0 ? 0 : 1,
    transform: [{ translateX: position.get() }],
  }));

  const content = (
    <>
      {items.map((item) => (
        <Tab
          key={item.value}
          {...item}
          selected={item.value === value}
          onPress={() => item.value !== value && onValueChange?.(item.value)}
          onLayout={(event) => measure(item.value, event)}
          className={scrolls ? undefined : "flex-1"}
        />
      ))}
      <Animated.View
        pointerEvents="none"
        style={[{ position: "absolute", left: -10, bottom: 6 }, slide]}
      >
        <View className="h-[3px] w-5 rounded-soft-full bg-soft-border-selected" />
      </Animated.View>
    </>
  );

  return (
    <View testID={testID} className={className}>
      {scrolls ? (
        <ScrollView {...scroller} contentContainerStyle={{ paddingHorizontal: 4 }}>
          {content}
        </ScrollView>
      ) : (
        <View className="flex-row">{content}</View>
      )}
    </View>
  );
}

function Tab({
  label,
  count,
  disabled: wantsDisabled,
  selected,
  onPress,
  onLayout,
  className,
}: TabItem & {
  selected: boolean;
  onPress: () => void;
  onLayout: (event: LayoutChangeEvent) => void;
  className?: string;
}) {
  const disabled = useDisabled(wantsDisabled);
  const tab = usePressable({ onPress, disabled });
  return (
    <Pressable
      {...tab.props}
      onLayout={(event) => {
        tab.props.onLayout?.(event);
        onLayout(event);
      }}
      className={className}
    >
      <View className="min-h-soft-control-lg flex-row items-center justify-center gap-1 px-3">
        <Text
          numberOfLines={1}
          className={cx(
            "shrink text-soft-md transition-colors duration-100",
            selected && "font-soft-semibold",
            disabled
              ? "text-soft-text-disabled"
              : selected
                ? "text-soft-text-primary"
                : "text-soft-text-secondary",
          )}
        >
          {label}
        </Text>
        {count !== undefined && (
          <Text
            className={cx(
              "text-soft-xs transition-colors duration-100",
              disabled
                ? "text-soft-text-disabled"
                : selected
                  ? "text-soft-brand-text"
                  : "text-soft-text-tertiary",
            )}
          >
            {count}
          </Text>
        )}
      </View>
    </Pressable>
  );
}
