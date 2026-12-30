import { type RefObject, useEffect, useRef } from "react";
import {
  type ImageSourcePropType,
  Pressable,
  ScrollView,
  useWindowDimensions,
  View,
} from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { Avatar } from "../display/avatar";
import { FadeLayer } from "../common/fade-layer";
import { cx, type IconComponent, useColor } from "../common/lib";
import { move } from "../common/motion";
import { Overlay } from "../common/overlay";
import { PressLayer } from "../common/press-layer";
import { Text } from "../common/text";

export type DrawerItemProps = {
  label: string;
  icon: IconComponent;
  /** 右边的数量，例如未读条数 */
  count?: number;
  /** 当前所在的页面 */
  selected?: boolean;
  /** 在抽屉里，点了马上调用，抽屉同时收起 */
  onPress: () => void;
};

export type DrawerProps = {
  visible: boolean;
  /** 点遮罩、往左拖、选了一项和 Android 返回键都会调用 */
  onClose: () => void;
  /** 最上面的当前用户 */
  user?: { name: string; description?: string; image?: ImageSourcePropType };
  items: readonly DrawerItemProps[];
  /** 固定在最下面的，例如“设置” */
  footer?: readonly DrawerItemProps[];
  testID?: string;
};

/** 侧边抽屉 Drawer：一级入口超过 5 个时代替底部标签栏，两者只用一个。用按钮打开，只有 iOS 可以再加从左边缘右滑 */
export function Drawer({ visible, onClose, ...panel }: DrawerProps) {
  // 面板离开时不再更新，要用最新的值就从这里读
  const open = useRef(visible);
  useEffect(() => {
    open.current = visible;
  }, [visible]);
  return (
    <Overlay visible={visible} onDismiss={onClose} speed="slow">
      {(progress) => <Panel {...panel} open={open} onClose={onClose} progress={progress} />}
    </Overlay>
  );
}

function Panel({
  open,
  onClose,
  progress,
  user,
  items,
  footer,
  testID,
}: Omit<DrawerProps, "visible"> & {
  open: RefObject<boolean>;
  progress: SharedValue<number>;
}) {
  const insets = useSafeAreaInsets();
  const { width: screen } = useWindowDimensions();
  const width = Math.min(screen - 56, 304 + insets.left);
  const drag = useSharedValue(0);

  const release = () => {
    onClose();
    // 使用方没有关掉时，回到原位
    requestAnimationFrame(() => {
      if (open.current) drag.set(move(0));
    });
  };
  const pan = usePanGesture({
    activeOffsetX: [-10, 10],
    // 上下滑留给里面的列表
    failOffsetY: [-10, 10],
    onUpdate: (event) => {
      "worklet";
      drag.set(Math.min(0, event.translationX));
    },
    onDeactivate: (event) => {
      "worklet";
      const far = event.translationX < -width / 3 || event.velocityX < -800;
      if (far && event.translationX < 0) scheduleOnRN(release);
      else drag.set(move(0));
    },
  });
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateX: (progress.get() - 1) * width + drag.get() }],
  }));

  const list = (entries: readonly DrawerItemProps[]) =>
    entries.map((item) => (
      <DrawerItem
        key={item.label}
        {...item}
        onPress={() => {
          item.onPress();
          onClose();
        }}
      />
    ));

  return (
    <View pointerEvents="box-none" className="flex-1 flex-row">
      <GestureDetector gesture={pan}>
        <Animated.View style={[{ width }, slide]} testID={testID}>
          <View
            className="flex-1 gap-2 rounded-r-soft-3xl bg-soft-bg-raised pr-4 shadow-soft-lg"
            // 设计稿上是 64 和 40，减去 iPhone 17 的安全区 62 和 34。iPhone Duo 上边没有安全区，至少留 16
            style={{
              paddingTop: Math.max(insets.top + 2, 16),
              paddingBottom: Math.max(insets.bottom + 6, 16),
              paddingLeft: insets.left + 16,
            }}
          >
            {user && (
              <View accessible className="flex-row items-center gap-3 px-3 pb-4">
                <Avatar name={user.name} image={user.image} />
                <View className="flex-1">
                  <Text
                    numberOfLines={1}
                    className="text-soft-lg font-semibold text-soft-text-primary"
                  >
                    {user.name}
                  </Text>
                  {user.description !== undefined && (
                    <Text numberOfLines={1} className="text-soft-sm text-soft-text-secondary">
                      {user.description}
                    </Text>
                  )}
                </View>
              </View>
            )}
            <ScrollView
              bounces={false}
              showsVerticalScrollIndicator={false}
              style={{ flex: 1 }}
              contentContainerStyle={{ gap: 4 }}
            >
              {list(items)}
            </ScrollView>
            {footer && <View className="gap-1">{list(footer)}</View>}
          </View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

/** 抽屉里的一项 DrawerItem */
function DrawerItem({ label, icon: Icon, count, selected = false, onPress }: DrawerItemProps) {
  const iconColor = useColor(selected ? "brand-text" : "text-secondary");
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress}>
      {({ pressed }) => (
        <View className="min-h-12 flex-row items-center gap-3 px-3">
          <FadeLayer visible={selected} className="rounded-soft-xl bg-soft-brand-muted" />
          <PressLayer pressed={pressed} className="rounded-soft-xl" />
          <Icon size={24} color={iconColor} />
          <Text
            numberOfLines={1}
            className={cx(
              "flex-1 text-soft-lg",
              selected ? "font-semibold text-soft-brand-text" : "text-soft-text-primary",
            )}
          >
            {label}
          </Text>
          {count !== undefined && (
            <Text
              className={cx(
                "text-soft-sm",
                selected ? "text-soft-brand-text" : "text-soft-text-secondary",
              )}
            >
              {count}
            </Text>
          )}
        </View>
      )}
    </Pressable>
  );
}
