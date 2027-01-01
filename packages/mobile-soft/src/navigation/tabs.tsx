import { usePressable } from "@ui/base-native/pressable";
import { useTabStrip } from "@ui/base-native/tab-strip";
import { type LayoutChangeEvent, Pressable, ScrollView, View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { cx } from "../common/lib";
import { motion } from "../common/motion";
import { Text } from "../common/text";
import { useDisabled } from "../common/environment";

export type TabItem<Value extends string = string> = {
  /** 这一项的值，选中时交给 onValueChange，各项不能重复 */
  value: Value;
  /** 这一项的名称，尽量短 */
  label: string;
  /** 名称旁边的数量，要带就每一项都带 */
  count?: number;
  /** 这一项不能选。默认能选；所在的容器禁用时都不能选 */
  disabled?: boolean;
};

export type TabsProps<Value extends string> = {
  /** 有哪几项，从左往右排 */
  items: readonly TabItem<Value>[];
  /** 选中的是哪一项，写那一项的 value */
  value: Value;
  /** 点了一项时调用，参数是那一项的 value */
  onValueChange?: (value: Value) => void;
  /**
   * 各项占多宽，不传就按数量定：4 项以内等分，更多时滚动
   *
   * - `fixed`：等分整行的宽度
   * - `scroll`：按文字定宽，放不下时横着滚动
   */
  variant?: "fixed" | "scroll";
  /** 只用来排布 */
  className?: string;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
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

type TabProps = TabItem & {
  /** 是不是选中的那一项 */
  selected: boolean;
  /** 点了这一项时调用 */
  onPress: () => void;
  /** 量这一项的位置，指示条按它走 */
  onLayout: (event: LayoutChangeEvent) => void;
  /** 这一项的宽度，等分时用 */
  className?: string;
};

function Tab({
  label,
  count,
  disabled: wantsDisabled,
  selected,
  onPress,
  onLayout,
  className,
}: TabProps) {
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
