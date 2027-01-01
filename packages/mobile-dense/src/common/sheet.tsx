import { useSheetDrag } from "@ui/base-native/sheet-drag";
import { useSheetFrame } from "@ui/base-native/sheet-frame";
import { type SheetList, useSheetList } from "@ui/base-native/sheet-list";
import type { ReactNode } from "react";
import { useWindowDimensions, View } from "react-native";
import type { PanGesture } from "react-native-gesture-handler";
import Animated, { type SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Divider } from "../basic/divider";
import { mergeClasses } from "./lib";
import { motion } from "./motion";
import { Overlay } from "./overlay";
import { Text } from "./text";
import { WIDEST } from "./use-sides";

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
  /** 面板的类名：底色、描边、上边两角的圆角、最大宽度。宽度只能用 max-w-* 改窄，最宽 560 */
  className?: string;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

/** 从屏幕底部滑入的面板，能往下拖着关闭。底部弹层用它，应用自己的弹层也可以用 */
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
  const { width } = useWindowDimensions();
  const frame = useSheetFrame({ insets, widest: WIDEST });
  const list = useSheetList();
  const drag = useSheetDrag({ motion, progress, onClose, enabled: draggable, list });

  return (
    <View {...frame.container}>
      <Animated.View
        onLayout={drag.onLayout}
        pointerEvents="box-none"
        style={[frame.slide, { alignItems: "center" }, drag.style]}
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
            // 面板自己往屏幕下面伸，左右两条描边才接得上
            marginBottom: -frame.below,
            paddingBottom: insets.bottom + frame.below,
            ...frame.panel,
          }}
        >
          {children(drag.gesture, list)}
        </View>
      </Animated.View>
    </View>
  );
}

export type SheetHeaderProps = {
  /** 弹层的标题 */
  title: string;
  /** 和第一套的参数一致。第二套没有拖动条，整个标题行就是拖动区，收下也不画 */
  handle?: boolean;
  /** 标题右边的按钮 */
  children?: ReactNode;
  /** 标题那一行的类名 */
  className?: string;
  /** 标题文字的类名 */
  titleClassName?: string;
};

/** 弹层最上面的标题行和下面的分割线。上沿的描边算在标题行的 48 里，所以只放在 Sheet 的最上面 */
export function SheetHeader({ title, children, className, titleClassName }: SheetHeaderProps) {
  return (
    <View className="-mt-px">
      <View className={mergeClasses("min-h-12 flex-row items-center pl-4", className)}>
        <Text
          className={mergeClasses(
            "flex-1 font-dense-semibold text-dense-lg text-dense-text-primary",
            titleClassName,
          )}
        >
          {title}
        </Text>
        {children}
      </View>
      <Divider />
    </View>
  );
}
