import { useSheetDrag } from "@ui/base-native/sheet-drag";
import type { ReactNode } from "react";
import { useWindowDimensions, View } from "react-native";
import type { PanGesture } from "react-native-gesture-handler";
import Animated, { type SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { motion } from "./motion";
import { Overlay } from "./overlay";
import { Text } from "./text";
import { useSheetSides, WIDEST } from "./use-sides";
import { cx } from "./lib";
import { backgroundOf, withClasses } from "../parts/classes";

export type SheetProps = {
  visible: boolean;
  /** 点遮罩、下拉和 Android 返回键都会调用 */
  onClose: () => void;
  /**
   * 完全收起以后调用。要接着弹系统的相册、分享面板时放在这里，iOS 上弹层没收完它们弹不出来。
   * 接着弹别的浮层不用等，Overlay 会自己排队
   */
  onClosed?: () => void;
  /** 里面有输入框时打开，内容会让开键盘 */
  avoidKeyboard?: boolean;
  /** 不能拖动时关掉，例如内容正在自己滚动 */
  draggable?: boolean;
  /** 参数是下拉关闭的手势，用 GestureDetector 接在能拖的那一块上 */
  children: (pan: PanGesture) => ReactNode;
  /** 面板的类名：底色、圆角、宽度。宽度只能改窄，最宽 560 */
  className?: string;
  testID?: string;
};

/** 从屏幕底部滑入的面板，能往下拖着关闭。底部弹层和操作菜单都用它，应用自己的弹层也可以用 */
export function Sheet({ visible, onClose, onClosed, avoidKeyboard, ...panel }: SheetProps) {
  return (
    <Overlay
      visible={visible}
      onDismiss={onClose}
      onClosed={onClosed}
      speed="slow"
      avoidKeyboard={avoidKeyboard}
    >
      {(progress) => <Panel {...panel} onClose={onClose} progress={progress} />}
    </Overlay>
  );
}

function Panel({
  onClose,
  draggable,
  progress,
  children,
  className,
  testID,
}: Pick<SheetProps, "onClose" | "draggable" | "children" | "className" | "testID"> & {
  progress: SharedValue<number>;
}) {
  const insets = useSafeAreaInsets();
  const { height: screen } = useWindowDimensions();
  const sides = useSheetSides();
  const drag = useSheetDrag({ motion, progress, onClose, enabled: draggable });

  return (
    <View
      pointerEvents="box-none"
      className="flex-1 items-center justify-end"
      style={{ paddingTop: insets.top }}
    >
      {/* 键盘弹出、屏幕又矮时跟着变矮，标题和关闭按钮不会顶到屏幕外面 */}
      <Animated.View
        onLayout={drag.onLayout}
        style={[
          { width: "100%", maxWidth: WIDEST, maxHeight: screen * 0.9, flexShrink: 1 },
          drag.style,
        ]}
        testID={testID}
      >
        {/* 往下多铺一截：iOS 27 的键盘上面两个角是圆的，不铺的话角上会露出后面的遮罩 */}
        <View
          pointerEvents="none"
          className={withClasses(
            "absolute inset-x-0 top-full h-10 bg-soft-bg-raised",
            backgroundOf(className),
          )}
        />
        <View
          // 项目把面板改窄时要居中
          className={withClasses(
            cx(
              "shrink overflow-hidden rounded-t-soft-3xl bg-soft-bg-raised",
              className && "w-full self-center",
            ),
            className,
          )}
          style={sides}
        >
          {children(drag.gesture)}
          <View style={{ height: insets.bottom }} />
        </View>
      </Animated.View>
    </View>
  );
}

export type SheetHeaderProps = {
  title: string;
  /** 不能下拉收起时不画拖动条，位置照样留着 */
  handle?: boolean;
  /** 标题右边的按钮 */
  children?: ReactNode;
  /** 标题那一行的类名 */
  className?: string;
  titleClassName?: string;
};

/** 弹层最上面的拖动条和标题行。底部弹层和地图上的弹层共用 */
export function SheetHeader({
  title,
  handle = true,
  children,
  className,
  titleClassName,
}: SheetHeaderProps) {
  return (
    <>
      <View className="h-5 items-center justify-center">
        {handle && <View className="h-1 w-9 rounded-soft-full bg-soft-border-default" />}
      </View>
      <View className={withClasses("min-h-12 flex-row items-center pl-4 pr-1", className)}>
        <Text
          accessibilityRole="header"
          className={withClasses(
            "flex-1 text-soft-xl font-soft-semibold text-soft-text-primary",
            titleClassName,
          )}
        >
          {title}
        </Text>
        {children}
      </View>
    </>
  );
}
