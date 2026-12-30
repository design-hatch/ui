import { usePressable } from "@ui/base-native/pressable";
import { useSheetDrag } from "@ui/base-native/sheet-drag";
import type { ReactNode } from "react";
import { Pressable, ScrollView, useWindowDimensions, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated, { type SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "../basic/button";
import { Divider } from "../basic/divider";
import { CloseIcon } from "../common/icons";
import { mergeClasses, useColor } from "../common/lib";
import { motion } from "../common/motion";
import { Overlay } from "../common/overlay";
import { PressLayer } from "../common/press-layer";
import { Text } from "../common/text";

type SheetAction = {
  /** 写具体动作，例如“查看 12 个结果” */
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
};

export type BottomSheetProps = {
  visible: boolean;
  /**
   * 点关闭、点遮罩、往下拖标题栏和 Android 返回键都会调用。
   * 不传就是必须选下面的一个按钮，例如请用户看隐私政策：没有关闭按钮，点别处也不收起
   */
  onClose?: () => void;
  title: string;
  /** 标题右边的文字操作，例如“重置”。传了就代替关闭按钮，这时下面只放一个主要按钮 */
  action?: { label: string; onPress: () => void; disabled?: boolean };
  primary?: SheetAction;
  secondary?: Omit<SheetAction, "loading">;
  /** 内容默认带 16 的边距和间隔；只放列表时关掉，条目才能左右铺满 */
  padded?: boolean;
  /** 内容自己会滚动时关掉，例如滚轮 */
  scrollable?: boolean;
  children: ReactNode;
  /** 改局部的样子 */
  classNames?: {
    /** 整块面板：底色、描边、上边两角的圆角、最大宽度 */
    panel?: string;
    /** 标题那一行 */
    header?: string;
    title?: string;
    /** 放内容的那一块：留白和间隔 */
    content?: string;
    /** 放按钮的那一行 */
    actions?: string;
  };
  testID?: string;
};

/** 底部弹层 BottomSheet：放补充内容或少量选项。内容超过屏幕九成高时改用新页面 */
export function BottomSheet({
  visible,
  onClose,
  title,
  action,
  primary,
  secondary,
  padded = true,
  scrollable = true,
  children,
  classNames = {},
  testID,
}: BottomSheetProps) {
  const body = (
    <View className={mergeClasses(padded && "gap-4 p-4", classNames.content)}>{children}</View>
  );
  return (
    <Overlay visible={visible} onDismiss={onClose} speed="slow" avoidKeyboard>
      {(progress) => (
        <Panel
          progress={progress}
          onClose={onClose}
          className={classNames.panel}
          testID={testID}
          header={
            <>
              <View
                className={mergeClasses("min-h-12 flex-row items-center pl-4", classNames.header)}
              >
                <Text
                  accessibilityRole="header"
                  className={mergeClasses(
                    "flex-1 font-dense-semibold text-dense-lg text-dense-text-primary",
                    classNames.title,
                  )}
                >
                  {title}
                </Text>
                {action ? (
                  <Button variant="ghost" {...action} />
                ) : (
                  onClose && <CloseButton onPress={onClose} />
                )}
              </View>
              <Divider />
            </>
          }
        >
          {scrollable ? (
            <ScrollView
              bounces={false}
              keyboardShouldPersistTaps="handled"
              style={{ flexGrow: 0, flexShrink: 1 }}
            >
              {body}
            </ScrollView>
          ) : (
            body
          )}
          {(primary || secondary) && (
            <>
              <Divider />
              <View
                className={mergeClasses("flex-row justify-end gap-2 px-4 py-3", classNames.actions)}
              >
                {secondary && (
                  <Button
                    variant="secondary"
                    label={secondary.label}
                    onPress={secondary.onPress}
                    disabled={secondary.disabled || primary?.loading}
                    className="shrink"
                  />
                )}
                {primary && (
                  <Button
                    label={primary.label}
                    onPress={primary.onPress}
                    status={primary.loading ? "loading" : "idle"}
                    disabled={primary.disabled}
                    className="shrink"
                  />
                )}
              </View>
            </>
          )}
        </Panel>
      )}
    </Overlay>
  );
}

/** 宽屏上最宽多少，居中 */
const WIDEST = 560;
/** 往屏幕下面多铺多高：iOS 27 的键盘上面两个角是圆的，不铺的话角上会露出后面的遮罩 */
const BELOW = 40;

/** 从屏幕底部滑入的面板。只有标题栏能拖，内容照常滚动 */
function Panel({
  progress,
  onClose,
  header,
  className,
  children,
  testID,
}: Pick<BottomSheetProps, "onClose" | "children" | "testID"> & {
  progress: SharedValue<number>;
  header: ReactNode;
  className?: string;
}) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  // 居中以后已经让开的不再多让，只有碰到左右安全区时才要，例如合上的 iPhone Duo
  const spare = Math.max(0, (width - WIDEST) / 2);
  const drag = useSheetDrag({
    motion,
    progress,
    onClose: () => onClose?.(),
    enabled: onClose !== undefined,
  });

  return (
    <View
      pointerEvents="box-none"
      className="flex-1 items-center justify-end"
      style={{ paddingTop: insets.top }}
    >
      {/* 键盘弹出、屏幕又矮时跟着变矮，标题和关闭按钮不会顶到屏幕外面 */}
      <Animated.View
        onLayout={drag.onLayout}
        pointerEvents="box-none"
        style={[
          { width: "100%", maxHeight: height * 0.9, flexShrink: 1, alignItems: "center" },
          drag.style,
        ]}
        testID={testID}
      >
        <View
          className={mergeClasses(
            "max-w-[560px] shrink overflow-hidden rounded-t-dense-panel border border-dense-border-default bg-dense-bg-raised",
            className,
          )}
          style={{
            // 只要上沿一条线，但四边都画，左右两条推到屏幕外面：
            // Android 上只画一边时，左右两侧会露出 1 像素半透明的缝
            width: width + 2,
            marginBottom: -BELOW,
            paddingBottom: insets.bottom + BELOW,
            paddingLeft: Math.max(0, insets.left - spare),
            paddingRight: Math.max(0, insets.right - spare),
          }}
        >
          <GestureDetector gesture={drag.gesture}>
            {/* 上沿的描边算在标题栏的 48 里 */}
            <View collapsable={false} className="-mt-px">
              {header}
            </View>
          </GestureDetector>
          {children}
        </View>
      </Animated.View>
    </View>
  );
}

function CloseButton({ onPress }: { onPress: () => void }) {
  const button = usePressable({ label: "关闭", onPress });
  const color = useColor("text-secondary");
  return (
    <Pressable {...button.props}>
      {({ pressed }) => (
        <View className="h-12 w-12 items-center justify-center">
          <PressLayer pressed={pressed} />
          <CloseIcon size={20} color={color} />
        </View>
      )}
    </Pressable>
  );
}
