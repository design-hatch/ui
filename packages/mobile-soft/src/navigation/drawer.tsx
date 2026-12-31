import { usePressable } from "@ui/base-native/pressable";
import { useSheetDrag } from "@ui/base-native/sheet-drag";
import type { ReactNode } from "react";
import { Pressable, ScrollView, useWindowDimensions, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated, { type SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FadeLayer } from "../common/fade-layer";
import { cx, type IconComponent, useColor } from "../common/lib";
import { motion } from "../common/motion";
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
  /** 最上面固定的一块，例如当前用户的头像和名字。左右和下面的留白已经有了，读屏怎么念由里面自己写 */
  header?: ReactNode;
  items: readonly DrawerItemProps[];
  /** 固定在最下面的，例如“设置” */
  footer?: readonly DrawerItemProps[];
  testID?: string;
};

/** 侧边抽屉 Drawer：一级入口超过 5 个时代替底部标签栏，两者只用一个。用按钮打开，只有 iOS 可以再加从左边缘右滑 */
export function Drawer({ visible, onClose, ...panel }: DrawerProps) {
  return (
    <Overlay visible={visible} onDismiss={onClose} speed="slow">
      {(progress) => <Panel {...panel} onClose={onClose} progress={progress} />}
    </Overlay>
  );
}

function Panel({
  onClose,
  progress,
  header,
  items,
  footer,
  testID,
}: Omit<DrawerProps, "visible"> & { progress: SharedValue<number> }) {
  const insets = useSafeAreaInsets();
  const { width: screen } = useWindowDimensions();
  const width = Math.min(screen - 56, 304 + insets.left);
  const drag = useSheetDrag({ motion, progress, onClose, edge: "left" });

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
      <GestureDetector gesture={drag.gesture}>
        <Animated.View onLayout={drag.onLayout} style={[{ width }, drag.style]} testID={testID}>
          <View
            className="flex-1 gap-2 rounded-r-soft-3xl bg-soft-bg-raised pr-4 shadow-soft-lg"
            // 设计稿上是 64 和 40，减去 iPhone 17 的安全区 62 和 34。iPhone Duo 上边没有安全区，至少留 16
            style={{
              paddingTop: Math.max(insets.top + 2, 16),
              paddingBottom: Math.max(insets.bottom + 6, 16),
              paddingLeft: insets.left + 16,
            }}
          >
            {header && <View className="px-3 pb-4">{header}</View>}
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
  const item = usePressable({ onPress, selected });
  return (
    <Pressable {...item.props}>
      {({ pressed }) => (
        <View className="min-h-soft-control-lg flex-row items-center gap-3 px-3">
          <FadeLayer visible={selected} className="rounded-soft-xl bg-soft-brand-muted" />
          <PressLayer pressed={pressed} className="rounded-soft-xl" />
          <Icon size={24} color={iconColor} />
          <Text
            numberOfLines={1}
            className={cx(
              "flex-1 text-soft-lg",
              selected ? "font-soft-semibold text-soft-brand-text" : "text-soft-text-primary",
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
