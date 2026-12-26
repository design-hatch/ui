import { type ReactNode, useEffect, useState } from "react";
import {
  BackHandler,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { Button } from "@/components/ui/button";
import { FadeLayer } from "@/components/ui/fade-layer";
import { CheckIcon } from "@/components/ui/icons";
import { cx, useColor } from "@/components/ui/lib";
import { move, usePresence } from "@/components/ui/motion";
import { PressLayer } from "@/components/ui/press-layer";
import { Text } from "@/components/ui/text";
import { useSides } from "@/components/ui/use-sides";

export type FilterDropdownProps = {
  visible: boolean;
  /** 点遮罩、按 Android 返回键时调用。多选时，这次改的都不算 */
  onClose: () => void;
  /** 单选放几个 FilterOption，点了就生效并收起；多选放 FilterGroup，再传 primary。换成另一颗标签的内容时不用先收起 */
  children: ReactNode;
  /** 多选用，固定在底部，点了才生效，例如“查看 36 个结果” */
  primary?: { label: string; onPress: () => void; loading?: boolean; disabled?: boolean };
  /** 主要按钮左边的，例如“重置” */
  secondary?: { label: string; onPress: () => void; disabled?: boolean };
  testID?: string;
};

/**
 * 下拉筛选 FilterDropdown：从筛选条下沿展开。放在筛选条下面的内容区里、写在内容后面，会自己铺满内容区，所以点得到上面的标签。
 * 展开时由页面把顶部栏和筛选条换成 bg-ui-bg-raised、去掉影子，没选中的标签打开 sunken，和面板连成一块。
 * 筛选条要叠在内容区上面，例如写 z-10。
 * 展开时给下面的内容写 importantForAccessibility="no-hide-descendants"，收起时写 "auto"：Android 读屏才不会念到被盖住的
 */
export function FilterDropdown({
  visible,
  onClose,
  children,
  primary,
  secondary,
  testID,
}: FilterDropdownProps) {
  const { height: screen } = useWindowDimensions();
  const sides = useSides();
  const [area, setArea] = useState(screen);
  const { mounted, progress } = usePresence(visible);

  // 收起的动画里沿用最后一次打开时的内容：使用方关闭时常会同时清掉
  const next = { children, primary, secondary };
  const [content, setContent] = useState(next);
  if (
    visible &&
    (content.children !== children ||
      content.primary !== primary ||
      content.secondary !== secondary)
  ) {
    setContent(next);
  }

  useEffect(() => {
    if (!visible) return;
    const back = BackHandler.addEventListener("hardwareBackPress", () => {
      onClose();
      return true;
    });
    return () => back.remove();
  }, [visible, onClose]);

  const height = useSharedValue(0);
  const fade = useAnimatedStyle(() => ({ opacity: progress.get() }));
  const expand = useAnimatedStyle(() => ({ height: progress.get() * height.get() }));
  if (!mounted) return null;

  const multiple = content.primary !== undefined;
  return (
    <View
      // 收起时不再响应，免得点两次
      pointerEvents={visible ? "auto" : "none"}
      // 下面的列表读屏先不念；筛选条在外面，照样能选。只对 iOS 有用，Android 由页面自己藏
      accessibilityViewIsModal
      onAccessibilityEscape={onClose}
      onLayout={(event) => setArea(event.nativeEvent.layout.height)}
      testID={testID}
      className="absolute inset-0"
    >
      <Animated.View style={[StyleSheet.absoluteFill, fade]}>
        <Pressable
          accessible={false}
          importantForAccessibility="no"
          onPress={onClose}
          className="flex-1 bg-ui-bg-overlay"
        />
      </Animated.View>
      {/* 往上多伸 1，压在筛选条下面，接缝处不会露出细线 */}
      <Animated.View style={[{ position: "absolute", top: -1, left: 0, right: 0 }, expand]}>
        <View className="flex-1 overflow-hidden rounded-b-ui-3xl bg-ui-bg-raised">
          <View
            // 内容一开始就按完整的高度排好，靠外面这层裁掉
            onLayout={({ nativeEvent: { layout } }) => {
              height.set(progress.get() === 0 ? layout.height : move(layout.height));
            }}
            style={{ ...sides, maxHeight: Math.min(screen * 0.6, area) }}
            className="absolute inset-x-0 top-0"
          >
            <ScrollView
              bounces={false}
              nestedScrollEnabled
              style={{ flexGrow: 0, flexShrink: 1 }}
              contentContainerStyle={multiple ? styles.multiple : styles.single}
            >
              {content.children}
            </ScrollView>
            {content.primary && (
              <View className="flex-row gap-2 px-4 pb-4 pt-6">
                {content.secondary && (
                  <Button
                    variant="secondary"
                    label={content.secondary.label}
                    onPress={content.secondary.onPress}
                    disabled={content.secondary.disabled}
                    className="min-w-22"
                  />
                )}
                <Button
                  label={content.primary.label}
                  onPress={content.primary.onPress}
                  status={content.primary.loading ? "loading" : "idle"}
                  disabled={content.primary.disabled}
                  className="flex-1"
                />
              </View>
            )}
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  single: { paddingTop: 8, paddingHorizontal: 16, paddingBottom: 16, gap: 4 },
  multiple: { paddingTop: 12, paddingHorizontal: 16, gap: 20 },
});

export type FilterOptionProps = {
  label: string;
  onPress: () => void;
  selected?: boolean;
  disabled?: boolean;
};

/** 单选的一行 FilterOption */
export function FilterOption({
  label,
  onPress,
  selected = false,
  disabled = false,
}: FilterOptionProps) {
  const checkColor = useColor(disabled ? "text-disabled" : "brand-text");
  const highlighted = selected && !disabled;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
    >
      {({ pressed }) => (
        <View className="min-h-12 flex-row items-center gap-3 px-4">
          <FadeLayer visible={highlighted} className="rounded-ui-xl bg-ui-brand-muted" />
          <PressLayer pressed={pressed} className="rounded-ui-xl" />
          <Text
            className={cx(
              "flex-1 text-ui-lg",
              highlighted && "font-semibold",
              disabled
                ? "text-ui-text-disabled"
                : selected
                  ? "text-ui-brand-text"
                  : "text-ui-text-primary",
            )}
          >
            {label}
          </Text>
          {selected && <CheckIcon size={20} color={checkColor} />}
        </View>
      )}
    </Pressable>
  );
}

/** 多选里的一个条件：小标题加一排 Chip，Chip 要打开 sunken */
export function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-3">
      <Text accessibilityRole="header" className="text-ui-lg font-semibold text-ui-text-primary">
        {title}
      </Text>
      <View className="flex-row flex-wrap gap-2">{children}</View>
    </View>
  );
}
