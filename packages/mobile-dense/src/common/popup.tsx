import type { ReactNode } from "react";
import { View } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import { mergeClasses } from "./lib";
import { Overlay } from "./overlay";

export type PopupProps = {
  /** 是不是显示，由使用方控制 */
  visible: boolean;
  /** 点遮罩时调用；不传就点遮罩不关闭 */
  onDismiss?: () => void;
  /** Android 返回键，默认和 onDismiss 一样，都不传就不响应 */
  onBack?: () => void;
  /** 完全收起以后调用一次 */
  onClosed?: () => void;
  /** 里面有输入框时打开，内容会让开键盘 */
  avoidKeyboard?: boolean;
  /** 面板的类名：底色、描边、圆角、宽度，默认最宽 320 */
  className?: string;
  /** 面板里的内容，留白自己写。内容可能超过屏幕时自己套 ScrollView */
  children: ReactNode;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

/** 屏幕中间弹出的面板：遮罩、淡入放大和面板的外观。对话框用它，应用自己的弹窗也可以用 */
export function Popup({ className, children, testID, ...overlay }: PopupProps) {
  return (
    <Overlay {...overlay}>
      {(progress) => (
        <View
          pointerEvents="box-none"
          className="flex-1 items-center justify-center px-4 py-12"
          testID={testID}
        >
          <PopIn progress={progress}>
            <View
              className={mergeClasses(
                "w-full max-w-80 shrink rounded-dense-panel border border-dense-border-default bg-dense-bg-raised",
                className,
              )}
            >
              {children}
            </View>
          </PopIn>
        </View>
      )}
    </Overlay>
  );
}

type PopInProps = {
  /** 出现的进度：0 是没出现，1 是完全出现 */
  progress: SharedValue<number>;
  /** 要淡入放大的内容 */
  children: ReactNode;
};

/** 淡入，同时从 95% 放大；离开时反过来 */
function PopIn({ progress, children }: PopInProps) {
  const pop = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [{ scale: 0.95 + progress.get() * 0.05 }],
  }));
  return (
    <Animated.View
      pointerEvents="box-none"
      style={[{ width: "100%", maxHeight: "100%", alignItems: "center" }, pop]}
    >
      {children}
    </Animated.View>
  );
}
