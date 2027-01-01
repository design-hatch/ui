import { useFollow } from "@ui/base-native/follow";
import { usePackedPressable } from "@ui/base-native/packed-pressable";
import { Pressable, View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { cx, type IconComponent, useColor } from "../common/lib";
import { motion } from "../common/motion";
import { Text } from "../common/text";
import { useDisabled } from "../common/environment";

export type SegmentItem<Value extends string = string> = {
  /** 这一段的值，选中时交给 onValueChange，各段不能重复 */
  value: Value;
  /** 各段的文字尽量等长 */
  label: string;
  /** 文字前面的图标 */
  icon?: IconComponent;
  /** 这一段不能选。默认能选；所在的容器禁用时整排都不能选 */
  disabled?: boolean;
};

export type SegmentedControlProps<Value extends string> = {
  /** 2 到 4 段 */
  items: readonly SegmentItem<Value>[];
  /** 选中的是哪一段，写那一段的 value */
  value: Value;
  /** 点了另一段时调用，参数是那一段的 value */
  onValueChange?: (value: Value) => void;
  /** 只用来排布，例如 mx-4 */
  className?: string;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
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
  const position = useFollow({ motion, to: active });
  // 百分比按自己的宽度算，自己的宽度正好是一段加一个间隔
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateX: `${position.get() * 100}%` }],
  }));

  return (
    <View
      testID={testID}
      className={cx(
        "min-h-soft-control-lg flex-row gap-0.5 rounded-soft-full bg-soft-bg-sunken p-1",
        className,
      )}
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

type SegmentProps = SegmentItem & {
  /** 是不是选中的那一段 */
  selected: boolean;
  /** 点了这一段时调用 */
  onPress: () => void;
};

function Segment({ label, icon: Icon, disabled: wantsDisabled, selected, onPress }: SegmentProps) {
  const disabled = useDisabled(wantsDisabled);
  const iconColor = useColor(
    disabled ? "text-disabled" : selected ? "text-primary" : "text-secondary",
  );
  const button = usePackedPressable({ disabled, onPress });
  return (
    // 高 40，加上四周的留白，点按区域是 48；左右挨着，只补上下
    <Pressable {...button.props} className="flex-1">
      <View className="min-h-soft-control-md flex-1 flex-row items-center justify-center gap-1.5 px-2">
        {Icon && <Icon size={16} color={iconColor} />}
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
      </View>
    </Pressable>
  );
}
