import { type ReactNode, useEffect, useRef, useState } from "react";
import { View } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LocateButton, type LocateButtonProps } from "../components/locate-button";
import { DURATION, EASING } from "@ui/mobile-soft/motion";
import { SearchField } from "@ui/mobile-soft/search-field";
import { TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";
import { useSides } from "@ui/mobile-soft/use-sides";

/** 地图上的搜索栏占多高，不算安全区 */
export const MAP_BAR = 56;
/** 卡片离安全区下边多远；没有卡片时定位按钮也停在这里 */
const MARGIN = 8;
/** 定位按钮离弹层、卡片多远 */
const GAP = 12;

/** 浮在地图上的搜索栏：真的能输入，按键盘上的“搜索”才去找 */
export function MapSearchBar({
  placeholder,
  onBack,
  onSearch,
}: {
  placeholder: string;
  onBack: () => void;
  onSearch: (text: string) => void;
}) {
  const [text, setText] = useState("");
  return (
    <TopBar
      leading={<TopBarBack onPress={onBack} />}
      title={
        <SearchField
          cancelable={false}
          value={text}
          onChangeText={setText}
          placeholder={placeholder}
          returnKeyType="search"
          onSubmitEditing={() => text.trim() && onSearch(text.trim())}
        />
      }
      className="absolute inset-x-0 top-0"
    />
  );
}

/** 浮在地图底部的卡片，从屏幕下边滑进滑出 */
export function MapCard({
  visible,
  height,
  onHeightChange,
  children,
}: {
  visible: boolean;
  /** 现在露出多高，算到屏幕下边，会一直写进去 */
  height: SharedValue<number>;
  /** 完全露出来有多高 */
  onHeightChange?: (height: number) => void;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const sides = useSides(16);
  const [size, setSize] = useState(0);
  const whole = size && size + insets.bottom + MARGIN;
  useEffect(() => {
    if (whole > 0) onHeightChange?.(whole);
  }, [whole]);

  const shown = useSharedValue(visible ? 1 : 0);
  useEffect(() => {
    shown.set(
      visible
        ? withTiming(1, { duration: DURATION.slow, easing: EASING.enter })
        : withTiming(0, { duration: DURATION.normal, easing: EASING.exit }),
    );
  }, [visible, shown]);
  useAnimatedReaction(
    () => shown.get() * whole,
    (value) => height.set(value),
  );
  const slide = useAnimatedStyle(() => ({
    // 影子也要滑出去，多走一截
    transform: [{ translateY: (1 - shown.get()) * (whole + 40) }],
    opacity: whole > 0 ? 1 : 0,
  }));

  // 滑出去的时候还是原来的内容
  const last = useRef(children);
  if (visible) last.current = children;
  return (
    <Animated.View
      pointerEvents={visible ? "box-none" : "none"}
      accessibilityElementsHidden={!visible}
      importantForAccessibility={visible ? "auto" : "no-hide-descendants"}
      onLayout={(event) => setSize(event.nativeEvent.layout.height)}
      style={[
        {
          position: "absolute",
          left: sides.paddingLeft,
          right: sides.paddingRight,
          bottom: insets.bottom + MARGIN,
        },
        slide,
      ]}
    >
      {last.current}
    </Animated.View>
  );
}

/** 定位按钮，一直停在弹层和卡片的上方 */
export function MapLocateButton({
  sheet,
  card,
  ...button
}: LocateButtonProps & { sheet?: SharedValue<number>; card: SharedValue<number> }) {
  const insets = useSafeAreaInsets();
  const sides = useSides(16);
  const follow = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: -Math.max(
          insets.bottom + MARGIN,
          card.get() + GAP,
          sheet ? sheet.get() + GAP : 0,
        ),
      },
    ],
  }));
  return (
    <Animated.View style={[{ position: "absolute", right: sides.paddingRight, bottom: 0 }, follow]}>
      <View>
        <LocateButton {...button} />
      </View>
    </Animated.View>
  );
}
