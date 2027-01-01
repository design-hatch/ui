import { useFollow } from "@ui/base-native/follow";
import { usePressable } from "@ui/base-native/pressable";
import { TabScenes } from "@ui/base-native/tab-scenes";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { cx, type IconComponent, useColor } from "../common/lib";
import { motion } from "../common/motion";
import { Text } from "../common/text";
import { useSides } from "../common/use-sides";
import { FloatingBar } from "../common/floating-bar";
import { hasBadge } from "../parts/badge-slot";

export type TabBarItem<Value extends string = string> = {
  /** 这一项的值，选中时交给 onValueChange，各项不能重复 */
  value: Value;
  /** 始终显示，尽量两个字 */
  label: string;
  /** 文字上面的图标 */
  icon: IconComponent;
  /**
   * 角标，叠在图标的右上角，一般放 Badge：位置留的是一个数字那么大（22 见方），比它小的圆点在里面居中，
   * 比它宽的往右长。选中时外面描一圈选中的底色
   */
  badge?: ReactNode;
};

export type TabBarProps<Value extends string> = {
  /** 3 到 5 个一级入口 */
  items: readonly TabBarItem<Value>[];
  /** 现在是哪一项，写那一项的 value。选中的底色只跟着它走 */
  value: Value;
  /** 点了另一项，松手时调用。在这里先判断能不能换，能换才改 value；不改就停在原处 */
  onValueChange?: (value: Value) => void;
  /** 再点一次当前这一项，用来回到顶部 */
  onReselect?: (value: Value) => void;
  /** 只用来排布。悬浮在内容上方：absolute inset-x-0 bottom-0 */
  className?: string;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

/**
 * 底部标签栏 TabBar：切换一级页面。悬浮在内容上方，自己让出底部安全区；最后一条内容要停在它上方 16。
 * 选中的底色只跟着 value 走，变了才滑到新的一项上，不会先滑过去再退回来；换页的过渡用下面的 TabPages
 */
export function TabBar<Value extends string>({
  items,
  value,
  onValueChange,
  onReselect,
  className,
  testID,
}: TabBarProps<Value>) {
  const insets = useSafeAreaInsets();
  const sides = useSides();
  const active = items.findIndex((item) => item.value === value);

  // 底色在第几项上，滑动途中是小数
  const position = useFollow({ motion, to: active });

  // 百分比按自己的宽度算，自己的宽度正好是一项加一个间隔
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateX: `${position.get() * 100}%` }],
  }));

  return (
    <View
      testID={testID}
      // 两边和下面的空处留给内容
      pointerEvents="box-none"
      // 没有底部安全区的机型，离屏幕底部也留 16
      style={{ ...sides, paddingBottom: Math.max(insets.bottom, 8) }}
      className={className}
    >
      <View pointerEvents="box-none" className="px-4 pb-2">
        <FloatingBar>
          {active >= 0 && (
            // 四周的留白是 6，右边只让 4，另外 2 是最后一项后面的间隔
            <View pointerEvents="none" className="absolute inset-y-1.5 left-1.5 right-1">
              <Animated.View style={[{ flex: 1, width: `${100 / items.length}%` }, slide]}>
                <View className="mr-0.5 flex-1 rounded-soft-full bg-soft-brand-muted" />
              </Animated.View>
            </View>
          )}
          {items.map((item, index) => {
            const selected = item.value === value;
            return (
              <Item
                key={item.value}
                {...item}
                index={index}
                position={position}
                onPress={() => (selected ? onReselect?.(value) : onValueChange?.(item.value))}
              />
            );
          })}
        </FloatingBar>
      </View>
    </View>
  );
}

/** 底色盖住这一项多少，0 到 1：底色的中心离开 0.9 项的宽度，就完全没盖住 */
function coverage(position: number, index: number) {
  "worklet";
  return Math.max(0, 1 - Math.abs(position - index) / 0.9);
}

type ItemProps = TabBarItem & {
  /** 这是第几项 */
  index: number;
  /** 选中的底色现在走到了第几项，滑动时是小数 */
  position: SharedValue<number>;
  /** 点了这一项时调用 */
  onPress: () => void;
};

function Item({ label, icon, badge, index, position, onPress }: ItemProps) {
  // 颜色跟着底色走：选中和未选中的各画一层，底色盖住多少，选中的那层就露出多少
  const covered = useAnimatedStyle(() => ({ opacity: coverage(position.get(), index) }));
  const uncovered = useAnimatedStyle(() => ({ opacity: 1 - coverage(position.get(), index) }));
  const tab = usePressable({
    onPress,
  });
  return (
    <Pressable {...tab.props} className="flex-1">
      <View className="min-h-13">
        <Animated.View style={[{ flexGrow: 1, justifyContent: "center" }, uncovered]}>
          <Face label={label} icon={icon} selected={false} />
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, { justifyContent: "center" }, covered]}>
          <Face label={label} icon={icon} selected />
        </Animated.View>
        {hasBadge(badge) && (
          <View
            pointerEvents="none"
            className="absolute -top-0.5 left-1/2 ml-0.5 min-h-[22px] min-w-[22px] items-center justify-center"
          >
            <View className="p-0.5">
              {/* 选中时描一圈 2 的底色，把角标和图标分开 */}
              <Animated.View style={[StyleSheet.absoluteFill, covered]}>
                <View className="flex-1 rounded-soft-full bg-soft-brand-muted" />
              </Animated.View>
              {badge}
            </View>
          </View>
        )}
      </View>
    </Pressable>
  );
}

type FaceProps = Pick<TabBarItem, "label" | "icon"> & {
  /** 画成选中的样子 */
  selected: boolean;
};

function Face({ label, icon: Icon, selected }: FaceProps) {
  const color = useColor(selected ? "brand-text" : "text-secondary");
  return (
    <View className="items-center gap-0.5">
      <View className="h-[26px] items-center justify-center">
        <Icon size={24} color={color} />
      </View>
      <Text
        numberOfLines={1}
        className={cx(
          "text-soft-2xs",
          selected
            ? "font-soft-semibold text-soft-brand-text"
            : "font-soft-medium text-soft-text-secondary",
        )}
      >
        {label}
      </Text>
    </View>
  );
}

export type TabPagesProps<Value extends string> = {
  /** 各页的顺序，和标签栏的 items 一致，用来判断新页面从哪边进来 */
  values: readonly Value[];
  /** 现在显示哪一页，和标签栏的 value 一致 */
  value: Value;
  /** 画出一页。打开过的页面一直留着，滚动位置和填了一半的内容不丢 */
  children: (value: Value) => ReactNode;
  /** 只用来排布，要占满标签栏后面的区域：flex-1 */
  className?: string;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

/**
 * 标签栏换页的过渡：换到右边的一项，新页面从右边移入 16 并淡入，旧页面往左让开 8 并淡出；换到左边的反过来。
 * 自己管页面时用它；用导航库管页面的，在导航库里按同样的数值配
 */
export function TabPages<Value extends string>({
  values,
  value,
  children,
  className,
  testID,
}: TabPagesProps<Value>) {
  return (
    <View testID={testID} className={className}>
      <TabScenes motion={motion} values={values} value={value} enterFrom={16} leaveTo={8}>
        {children}
      </TabScenes>
    </View>
  );
}
