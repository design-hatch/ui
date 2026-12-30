import { type ComponentRef, useEffect, useRef, useState } from "react";
import { type LayoutRectangle, Pressable, ScrollView, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
} from "react-native-reanimated";
import { cx } from "../common/lib";
import { move } from "../common/motion";
import { Text } from "../common/text";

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
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const [viewport, setViewport] = useState(0);
  const [layouts, setLayouts] = useState<Partial<Record<Value, LayoutRectangle>>>({});
  const layout = layouts[value];
  const center = layout && layout.x + layout.width / 2;

  // 指示条中间的位置，-1 是还没量出来
  const position = useSharedValue(-1);
  useEffect(() => {
    // 第一次直接放好，之后才滑过去
    if (center !== undefined) position.set(position.get() < 0 ? center : move(center));
  }, [center, position]);
  const slide = useAnimatedStyle(() => ({
    opacity: position.get() < 0 ? 0 : 1,
    transform: [{ translateX: position.get() }],
  }));

  // 选中的滚到中间，两边的都露出来
  const reducedMotion = useReducedMotion();
  const placed = useRef(false);
  useEffect(() => {
    if (!scrolls || center === undefined || viewport === 0) return;
    scroller.current?.scrollTo({
      x: Math.max(0, center - viewport / 2),
      animated: placed.current && !reducedMotion,
    });
    placed.current = true;
  }, [scrolls, center, viewport, reducedMotion]);

  const content = (
    <>
      {items.map((item) => (
        <Tab
          key={item.value}
          {...item}
          selected={item.value === value}
          onPress={() => item.value !== value && onValueChange?.(item.value)}
          onMeasure={(next) => setLayouts((all) => ({ ...all, [item.value]: next }))}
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
        <ScrollView
          ref={scroller}
          horizontal
          showsHorizontalScrollIndicator={false}
          onLayout={(event) => setViewport(event.nativeEvent.layout.width)}
          contentContainerStyle={{ paddingHorizontal: 4 }}
        >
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
  disabled = false,
  selected,
  onPress,
  onMeasure,
  className,
}: TabItem & {
  selected: boolean;
  onPress: () => void;
  onMeasure: (layout: LayoutRectangle) => void;
  className?: string;
}) {
  return (
    <Pressable
      // 不用 tab：iOS 上读屏念不出它能点
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      onLayout={(event) => onMeasure(event.nativeEvent.layout)}
      className={className}
    >
      <View className="min-h-12 flex-row items-center justify-center gap-1 px-3">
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
