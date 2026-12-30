import {
  type ComponentRef,
  Fragment,
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react";
import { Keyboard, Pressable, ScrollView, useWindowDimensions, View } from "react-native";
import { GestureDetector, useLongPressGesture } from "react-native-gesture-handler";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { haptic } from "@/components/ui/haptics";
import { cx, type IconComponent, useColor } from "@/components/ui/lib";
import { closeOpenRow } from "@/components/ui/parts/open-row";
import { Overlay } from "@/components/ui/overlay";
import { PopIn } from "@/components/ui/parts/pop-in";
import { PressLayer } from "@/components/ui/press-layer";
import { RowActions } from "@/components/ui/row-actions";
import { Text } from "@/components/ui/text";

const WIDTH = 240;
/** 菜单和条目之间空 8，离屏幕左右边缘至少 16 */
const GAP = 8;
const MARGIN = 16;

type Box = { x: number; y: number; width: number; height: number };
type Screen = { width: number; height: number; top: number; bottom: number };
type Align = "left" | "right";

/** 优先放在条目下方，放不下改到上方；上下都放不下就贴着安全区的底边，盖住一部分条目 */
function place(target: Box, height: number, screen: Screen, align?: Align) {
  const below = target.y + target.height + GAP;
  const above = target.y - GAP - height;
  const lowest = screen.height - screen.bottom - height;
  const top = below <= lowest ? below : above >= screen.top ? above : Math.max(screen.top, lowest);
  // 没指定时看条目的中间在屏幕哪一半，靠右的和它的右边对齐
  const right = align ? align === "right" : target.x + target.width / 2 > screen.width / 2 + 1;
  const left = right ? target.x + target.width - WIDTH : target.x;
  return { top, left: Math.min(screen.width - MARGIN - WIDTH, Math.max(MARGIN, left)) };
}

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
  align?: Align;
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
  const ref = useRef<ComponentRef<typeof View>>(null);
  const [visible, setVisible] = useState(false);
  const [target, setTarget] = useState<Box | null>(null);
  // 选中的操作等菜单收完再执行：它可能要弹系统的分享面板，那些不会自己排队
  const chosen = useRef<(() => void) | null>(null);

  const open = () => {
    closeOpenRow();
    const show = () =>
      ref.current?.measureInWindow((x, y, width, height) => {
        setTarget({ x, y, width, height });
        setVisible(true);
      });
    if (!Keyboard.isVisible()) {
      show();
      return;
    }
    // 弹窗一出来系统就会收起键盘，聊天页的列表跟着下移，亮起的条目和原来那条就对不上。先收键盘，停稳了再量
    const hidden = Keyboard.addListener("keyboardDidHide", () => {
      hidden.remove();
      requestAnimationFrame(show);
    });
    Keyboard.dismiss();
  };
  const opened = useRef(!defaultOpen);
  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    open();
  });
  const press = useLongPressGesture({
    enabled: !disabled,
    onActivate: () => {
      "worklet";
      scheduleOnRN(haptic, "long-press");
      scheduleOnRN(open);
    },
  });

  return (
    <>
      <GestureDetector gesture={press}>
        <View ref={ref} collapsable={false} className={className} testID={testID}>
          <RowActions
            actions={disabled ? [] : [{ name: "longpress", label: "更多操作", onPress: open }]}
          >
            {children}
          </RowActions>
        </View>
      </GestureDetector>
      <Overlay visible={visible} onDismiss={() => setVisible(false)}>
        {(progress) =>
          target && (
            <Menu
              groups={groups}
              item={children}
              framed={framed}
              align={align}
              target={target}
              progress={progress}
              chosen={chosen}
              onClose={() => setVisible(false)}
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
  chosen,
  onClose,
}: {
  groups: ContextMenuProps["groups"];
  item: ReactNode;
  framed: boolean;
  align?: Align;
  target: Box;
  progress: SharedValue<number>;
  chosen: RefObject<(() => void) | null>;
  onClose: () => void;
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
  const spot = place(lit, size, screen, align);
  const fade = useAnimatedStyle(() => ({ opacity: progress.get() }));

  // 菜单收完才会卸载
  useEffect(
    () => () => {
      const run = chosen.current;
      chosen.current = null;
      run?.();
    },
    [chosen],
  );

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
        <View className={cx(framed && "rounded-ui-2xl bg-ui-bg-surface shadow-ui-sm")}>
          <View className={cx(framed && "overflow-hidden rounded-ui-2xl")}>{item}</View>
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
        <View className="shrink rounded-ui-2xl bg-ui-bg-raised shadow-ui-lg">
          <View className="shrink overflow-hidden rounded-ui-2xl">
            <ScrollView
              bounces={false}
              scrollEnabled={content > size + 1}
              onContentSizeChange={(_, next) => setContent(next)}
              style={{ flexGrow: 0, flexShrink: 1 }}
              contentContainerStyle={{ paddingVertical: 8 }}
            >
              {groups.map((items, index) => (
                <Fragment key={index}>
                  {index > 0 && <View className="mx-4 my-1 h-px bg-ui-border-default" />}
                  {items.map((each) => (
                    <ContextMenuItem
                      key={each.label}
                      {...each}
                      onPress={() => {
                        // 正在收起时又点了别的，只算第一次
                        if (chosen.current) return;
                        chosen.current = each.onPress;
                        onClose();
                      }}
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
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
    >
      {({ pressed }) => (
        <View className="min-h-12 flex-row items-center gap-3 px-4">
          <PressLayer pressed={pressed} />
          {Icon && <Icon size={20} color={iconColor} />}
          <Text
            className={cx(
              "flex-1 text-ui-lg",
              disabled
                ? "text-ui-text-disabled"
                : danger
                  ? "text-ui-error-text"
                  : "text-ui-text-primary",
            )}
          >
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}
