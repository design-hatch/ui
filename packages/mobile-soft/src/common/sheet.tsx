import { useSheetDrag } from "@ui/base-native/sheet-drag";
import { useSheetFrame } from "@ui/base-native/sheet-frame";
import { type SheetList, useSheetList } from "@ui/base-native/sheet-list";
import type { ReactNode } from "react";
import { View } from "react-native";
import type { PanGesture } from "react-native-gesture-handler";
import Animated, { type SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Environment } from "./environment";
import { motion } from "./motion";
import { Overlay } from "./overlay";
import { Text } from "./text";
import { WIDEST } from "./use-sides";
import { cx } from "./lib";
import { backgroundOf, withClasses } from "../parts/classes";

export type SheetProps = {
  /** 是不是显示，由使用方控制 */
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
  /** 不能拖动时关掉，例如必须选里面的一个按钮 */
  draggable?: boolean;
  /**
   * pan 是下拉关闭的手势，用 GestureDetector 接在能拖的那一块上，只能接一处：可以只是标题栏，也可以是整个面板。
   * 接在整个面板上、里面又有滚动列表时，把 list.gesture 接到滚动区，list.scroll 展开到 Animated.ScrollView 上：
   * 列表滚到顶以后再往下拖才关，标题栏一直能拖。别的情况不用管 list
   */
  children: (pan: PanGesture, list: SheetList) => ReactNode;
  /** 面板的类名：底色、圆角、宽度。宽度只能改窄，最宽 560 */
  className?: string;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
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

type PanelProps = Pick<
  SheetProps,
  "onClose" | "draggable" | "children" | "className" | "testID"
> & {
  /** 出现的进度：0 是没出现，1 是完全出现 */
  progress: SharedValue<number>;
};

function Panel({ onClose, draggable, progress, children, className, testID }: PanelProps) {
  const insets = useSafeAreaInsets();
  const frame = useSheetFrame({ insets, widest: WIDEST });
  const list = useSheetList();
  const drag = useSheetDrag({ motion, progress, onClose, enabled: draggable, list });

  return (
    <View {...frame.container}>
      <Animated.View onLayout={drag.onLayout} style={[frame.slide, drag.style]} testID={testID}>
        {/* 往屏幕下面多铺的一截 */}
        <View
          pointerEvents="none"
          className={withClasses(
            "absolute inset-x-0 top-full bg-soft-bg-raised",
            backgroundOf(className),
          )}
          style={{ height: frame.below }}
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
          style={frame.panel}
        >
          {/* 面板是白的，里面的输入框、筛选标签、列表分组据此换成凹陷底色 */}
          <Environment surface="surface">{children(drag.gesture, list)}</Environment>
          <View style={{ height: insets.bottom }} />
        </View>
      </Animated.View>
    </View>
  );
}

export type SheetHeaderProps = {
  /** 传文字用默认的字样，传节点原样放 */
  title: ReactNode;
  /** 不能下拉收起时不画拖动条，位置照样留着 */
  handle?: boolean;
  /** 标题右边的按钮 */
  children?: ReactNode;
  /** 标题那一行的类名 */
  className?: string;
  /** 标题文字的类名 */
  titleClassName?: string;
};

/** 弹层最上面的拖动条和标题行。底部弹层和停在几档的面板共用 */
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
        {typeof title === "string" ? (
          <Text
            className={withClasses(
              "flex-1 text-soft-xl font-soft-semibold text-soft-text-primary",
              titleClassName,
            )}
          >
            {title}
          </Text>
        ) : (
          <View className="flex-1">{title}</View>
        )}
        {children}
      </View>
    </>
  );
}
