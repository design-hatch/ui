import { useSheetDrag } from "@ui/base-native/sheet-drag";
import type { ReactNode } from "react";
import { useWindowDimensions, View } from "react-native";
import type { PanGesture } from "react-native-gesture-handler";
import Animated, { type SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { motion } from "../common/motion";
import { Overlay } from "../common/overlay";
import { Text } from "../common/text";
import { useSheetSides, WIDEST } from "../common/use-sides";

type SheetProps = {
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
  testID?: string;
};

/** 从屏幕底部滑入的面板，能往下拖着关闭。底部弹层和操作菜单共用，里面放什么由它们决定 */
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
  testID,
}: Pick<SheetProps, "onClose" | "draggable" | "children" | "testID"> & {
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
        <View pointerEvents="none" className="absolute inset-x-0 top-full h-10 bg-soft-bg-raised" />
        <View className="shrink overflow-hidden rounded-t-soft-3xl bg-soft-bg-raised" style={sides}>
          {children(drag.gesture)}
          <View style={{ height: insets.bottom }} />
        </View>
      </Animated.View>
    </View>
  );
}

/** 弹层最上面的拖动条和标题行，children 是标题右边的按钮。底部弹层和地图上的弹层共用 */
export function SheetHeader({
  title,
  handle = true,
  children,
}: {
  title: string;
  /** 不能下拉收起时不画拖动条，位置照样留着 */
  handle?: boolean;
  children?: ReactNode;
}) {
  return (
    <>
      <View className="h-5 items-center justify-center">
        {handle && <View className="h-1 w-9 rounded-soft-full bg-soft-border-default" />}
      </View>
      <View className="min-h-12 flex-row items-center pl-4 pr-1">
        <Text
          accessibilityRole="header"
          className="flex-1 text-soft-xl font-semibold text-soft-text-primary"
        >
          {title}
        </Text>
        {children}
      </View>
    </>
  );
}
