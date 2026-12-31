import { Fragment, type ReactNode, useState } from "react";
import { Pressable, ScrollView, useWindowDimensions, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { haptic } from "@ui/base-native/haptics";
import {
  type Box,
  type MenuAlign,
  placeMenu,
  useLongPressMenu,
} from "@ui/base-native/long-press-menu";
import { usePressable } from "@ui/base-native/pressable";
import { RowActions } from "@ui/base-native/row-actions";
import { cx, type IconComponent, useColor } from "../common/lib";
import { Overlay } from "../common/overlay";
import { PopIn } from "../parts/pop-in";
import { PressLayer } from "../common/press-layer";
import { Text } from "../common/text";

const WIDTH = 240;
/** 菜单和条目之间空 8，离屏幕左右边缘至少 16 */
const GAP = 8;
const MARGIN = 16;

export type ContextMenuItemProps = {
  label: string;
  /** 在长按菜单里，等菜单收完以后才调用，可以接着弹对话框、系统的分享面板 */
  onPress: () => void;
  icon?: IconComponent;
  /** 删除这类危险操作，用红色，单独放在最后一组。还要再弹对话框确认 */
  danger?: boolean;
  disabled?: boolean;
};

export type ContextMenuProps = {
  /** 菜单里的操作，一组或几组，组之间有分隔线。这些操作在别处也要能找到 */
  groups: readonly (readonly ContextMenuItemProps[])[];
  /** 条目自己有底色和圆角时关掉，例如图文卡片、消息气泡。默认给亮起的条目补上白底、圆角和影子 */
  framed?: boolean;
  /** 菜单和条目的哪一边对齐。默认看条目在屏幕哪一半；对方的消息很长时会算成靠右，要指定 */
  align?: MenuAlign;
  /** 一开始就打开菜单，用来告诉用户这里能长按 */
  defaultOpen?: boolean;
  /** 例如正在批量选择 */
  disabled?: boolean;
  /** 长按的条目。自己写的条目要用 useRowActions，读屏才打得开菜单 */
  children: ReactNode;
  /** 只用来排布，例如 self-end */
  className?: string;
  testID?: string;
};

/** 长按菜单 ContextMenu：长按条目弹出，条目保持亮起，其余部分变暗。和左滑操作一起用时包在它外面 */
export function ContextMenu({
  groups,
  framed = true,
  align,
  defaultOpen = false,
  disabled = false,
  children,
  className,
  testID,
}: ContextMenuProps) {
  const menu = useLongPressMenu({
    disabled,
    defaultOpen,
    onLongPress: () => haptic("long-press"),
    label: "更多操作",
  });

  return (
    <>
      <GestureDetector gesture={menu.gesture}>
        <View ref={menu.ref} collapsable={false} className={className} testID={testID}>
          <RowActions actions={menu.rowActions}>{children}</RowActions>
        </View>
      </GestureDetector>
      <Overlay visible={menu.visible} onDismiss={menu.close} onClosed={menu.onClosed}>
        {(progress) =>
          menu.target && (
            <Menu
              groups={groups}
              item={children}
              framed={framed}
              align={align}
              target={menu.target}
              progress={progress}
              onChoose={menu.choose}
            />
          )
        }
      </Overlay>
    </>
  );
}

function Menu({
  groups,
  item,
  framed,
  align,
  target,
  progress,
  onChoose,
}: {
  groups: ContextMenuProps["groups"];
  item: ReactNode;
  framed: boolean;
  align?: MenuAlign;
  target: Box;
  progress: SharedValue<number>;
  /** 菜单收完以后才执行 */
  onChoose: (run: () => void) => void;
}) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [size, setSize] = useState(0);
  const [content, setContent] = useState(0);
  // 补了白底的条目和菜单左边对齐：通栏的那一行两边各让出 16
  const x = framed ? Math.max(MARGIN, target.x) : target.x;
  const right = target.x + target.width;
  const lit = { ...target, x, width: (framed ? Math.min(width - MARGIN, right) : right) - x };
  const screen = { width, height, top: insets.top, bottom: insets.bottom };
  const spot = placeMenu(
    lit,
    { width: WIDTH, height: size, gap: GAP, margin: MARGIN },
    screen,
    align,
  );
  const fade = useAnimatedStyle(() => ({ opacity: progress.get() }));

  return (
    <>
      <Animated.View
        // 只是让人看清在操作哪一条，点它和点遮罩一样
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[
          { position: "absolute", left: lit.x, top: lit.y, width: lit.width, height: lit.height },
          fade,
        ]}
      >
        <View className={cx(framed && "rounded-soft-2xl bg-soft-bg-surface shadow-soft-sm")}>
          <View className={cx(framed && "overflow-hidden rounded-soft-2xl")}>{item}</View>
        </View>
      </Animated.View>
      <PopIn
        progress={progress}
        onLayout={(event) => setSize(event.nativeEvent.layout.height)}
        style={{
          position: "absolute",
          width: WIDTH,
          maxHeight: height - insets.top - insets.bottom,
          ...spot,
        }}
      >
        {/* 影子和裁切不能放在同一层，否则 iOS 上影子会被裁掉 */}
        <View className="shrink rounded-soft-2xl bg-soft-bg-raised shadow-soft-lg">
          <View className="shrink overflow-hidden rounded-soft-2xl">
            <ScrollView
              bounces={false}
              scrollEnabled={content > size + 1}
              onContentSizeChange={(_, next) => setContent(next)}
              style={{ flexGrow: 0, flexShrink: 1 }}
              contentContainerStyle={{ paddingVertical: 8 }}
            >
              {groups.map((items, index) => (
                <Fragment key={index}>
                  {index > 0 && <View className="mx-4 my-1 h-px bg-soft-border-default" />}
                  {items.map((each) => (
                    <ContextMenuItem
                      key={each.label}
                      {...each}
                      onPress={() => onChoose(each.onPress)}
                    />
                  ))}
                </Fragment>
              ))}
            </ScrollView>
          </View>
        </View>
      </PopIn>
    </>
  );
}

/** 长按菜单里的一项 ContextMenuItem */
export function ContextMenuItem({
  label,
  onPress,
  icon: Icon,
  danger = false,
  disabled = false,
}: ContextMenuItemProps) {
  const iconColor = useColor(disabled ? "text-disabled" : danger ? "error-text" : "text-secondary");
  const { props } = usePressable({ onPress, disabled });
  return (
    <Pressable {...props}>
      {({ pressed }) => (
        <View className="min-h-soft-control-lg flex-row items-center gap-3 px-4">
          <PressLayer pressed={pressed} />
          {Icon && <Icon size={20} color={iconColor} />}
          <Text
            className={cx(
              "flex-1 text-soft-lg",
              disabled
                ? "text-soft-text-disabled"
                : danger
                  ? "text-soft-error-text"
                  : "text-soft-text-primary",
            )}
          >
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}
