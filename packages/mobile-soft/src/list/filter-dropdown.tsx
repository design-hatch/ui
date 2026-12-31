import { useDropdown } from "@ui/base-native/dropdown";
import { useKept } from "@ui/base-native/kept";
import { usePressable } from "@ui/base-native/pressable";
import type { ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { Button } from "../basic/button";
import { FadeLayer } from "../common/fade-layer";
import { CheckIcon } from "../common/icons";
import { cx, useColor } from "../common/lib";
import { motion } from "../common/motion";
import { PressLayer } from "../common/press-layer";
import { Text } from "../common/text";
import { useSides } from "../common/use-sides";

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
 * 展开时由页面把顶部栏和筛选条换成 bg-soft-bg-raised、去掉影子，没选中的标签打开 sunken，和面板连成一块。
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
  const sides = useSides();
  const { mounted, root, fade, expand, content } = useDropdown({
    motion,
    visible,
    onClose,
    tallest: 0.6,
  });
  const body = useKept(visible, children);
  const main = useKept(visible, primary);
  const other = useKept(visible, secondary);
  if (!mounted) return null;

  return (
    <View {...root} testID={testID} className="absolute inset-0">
      <Animated.View style={[StyleSheet.absoluteFill, fade]}>
        <Pressable
          accessible={false}
          importantForAccessibility="no"
          onPress={onClose}
          className="flex-1 bg-soft-bg-overlay"
        />
      </Animated.View>
      {/* 往上多伸 1，压在筛选条下面，接缝处不会露出细线 */}
      <Animated.View style={[{ position: "absolute", top: -1, left: 0, right: 0 }, expand]}>
        <View className="flex-1 overflow-hidden rounded-b-soft-3xl bg-soft-bg-raised">
          <View
            // 内容一开始就按完整的高度排好，靠外面这层裁掉
            onLayout={content.onLayout}
            style={{ ...sides, maxHeight: content.maxHeight }}
            className="absolute inset-x-0 top-0"
          >
            <ScrollView
              bounces={false}
              nestedScrollEnabled
              style={{ flexGrow: 0, flexShrink: 1 }}
              contentContainerStyle={main ? styles.multiple : styles.single}
            >
              {body}
            </ScrollView>
            {main && (
              <View className="flex-row gap-2 px-4 pb-4 pt-6">
                {other && (
                  <Button
                    variant="secondary"
                    label={other.label}
                    onPress={other.onPress}
                    disabled={other.disabled}
                    className="min-w-22"
                  />
                )}
                <Button
                  label={main.label}
                  onPress={main.onPress}
                  status={main.loading ? "loading" : "idle"}
                  disabled={main.disabled}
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
  const option = usePressable({ onPress, selected, disabled });
  return (
    <Pressable {...option.props}>
      {({ pressed }) => (
        <View className="min-h-soft-control-lg flex-row items-center gap-3 px-4">
          <FadeLayer visible={highlighted} className="rounded-soft-xl bg-soft-brand-muted" />
          <PressLayer pressed={pressed} className="rounded-soft-xl" />
          <Text
            className={cx(
              "flex-1 text-soft-lg",
              highlighted && "font-soft-semibold",
              disabled
                ? "text-soft-text-disabled"
                : selected
                  ? "text-soft-brand-text"
                  : "text-soft-text-primary",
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
      <Text
        accessibilityRole="header"
        className="text-soft-lg font-soft-semibold text-soft-text-primary"
      >
        {title}
      </Text>
      <View className="flex-row flex-wrap gap-2">{children}</View>
    </View>
  );
}
