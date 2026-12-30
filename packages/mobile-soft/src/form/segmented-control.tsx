import { useEffect } from "react";
import { Pressable, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { cx, type IconComponent, useColor } from "../common/lib";
import { move } from "../common/motion";
import { Text } from "../common/text";

export type SegmentItem<Value extends string = string> = {
  value: Value;
  /** 各段的文字尽量等长 */
  label: string;
  icon?: IconComponent;
  disabled?: boolean;
};

export type SegmentedControlProps<Value extends string> = {
  /** 2 到 4 段 */
  items: readonly SegmentItem<Value>[];
  value: Value;
  onValueChange?: (value: Value) => void;
  /** 只用来排布，例如 mx-4 */
  className?: string;
  testID?: string;
};

/** 分段控件 SegmentedControl：切换同一内容的几种视图 */
export function SegmentedControl<Value extends string>({
  items,
  value,
  onValueChange,
  className,
  testID,
}: SegmentedControlProps<Value>) {
  const active = items.findIndex((item) => item.value === value);
  const position = useSharedValue(active);
  useEffect(() => {
    position.set(move(active));
  }, [active, position]);
  // 百分比按自己的宽度算，自己的宽度正好是一段加一个间隔
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateX: `${position.get() * 100}%` }],
  }));

  return (
    <View
      testID={testID}
      className={cx("min-h-12 flex-row gap-0.5 rounded-soft-full bg-soft-bg-sunken p-1", className)}
    >
      {active >= 0 && (
        // 四周的留白是 4，右边只让 2，另外 2 是最后一段后面的间隔
        <View pointerEvents="none" className="absolute inset-y-1 left-1 right-0.5">
          <Animated.View style={[{ flex: 1, width: `${100 / items.length}%` }, slide]}>
            <View className="mr-0.5 flex-1 rounded-soft-full bg-soft-bg-raised shadow-soft-sm" />
          </Animated.View>
        </View>
      )}
      {items.map((item) => (
        <Segment
          key={item.value}
          {...item}
          selected={item.value === value}
          onPress={() => item.value !== value && onValueChange?.(item.value)}
        />
      ))}
    </View>
  );
}

function Segment({
  label,
  icon: Icon,
  disabled = false,
  selected,
  onPress,
}: SegmentItem & { selected: boolean; onPress: () => void }) {
  const iconColor = useColor(
    disabled ? "text-disabled" : selected ? "text-primary" : "text-secondary",
  );
  return (
    <Pressable
      // 不用 tab：iOS 上读屏念不出它能点
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      // 高 40，加上四周的留白，点按区域是 48
      hitSlop={{ top: 4, bottom: 4 }}
      onPress={onPress}
      className="flex-1"
    >
      <View className="min-h-10 flex-1 flex-row items-center justify-center gap-1.5 px-2">
        {Icon && <Icon size={16} color={iconColor} />}
        <Text
          numberOfLines={1}
          className={cx(
            "shrink text-soft-md transition-colors duration-100",
            selected && "font-semibold",
            disabled
              ? "text-soft-text-disabled"
              : selected
                ? "text-soft-text-primary"
                : "text-soft-text-secondary",
          )}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
}
