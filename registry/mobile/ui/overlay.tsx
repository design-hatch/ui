import { type ReactNode, useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import { cx } from "@/components/ui/lib";
import { usePresence } from "@/components/ui/motion";

/** 浮层：盖住整个屏幕的一层，默认带遮罩。弹层、抽屉、菜单都放在它里面，出现和离开的动画由它计时 */
export function Overlay({
  visible,
  onDismiss,
  speed = "normal",
  avoidKeyboard = false,
  dim = true,
  children,
}: {
  visible: boolean;
  /** 点遮罩、按 Android 返回键时调用。不传就是都不响应 */
  onDismiss?: () => void;
  /** 从屏幕边缘滑入的用 slow，淡入的用 normal */
  speed?: "normal" | "slow";
  /** 里面有输入框时打开，内容会让开键盘 */
  avoidKeyboard?: boolean;
  /** 遮罩要不要变暗。关掉后看不见遮罩，点别处照样关闭，例如气泡提示 */
  dim?: boolean;
  /** progress 从 0 到 1 是出现，回到 0 是离开 */
  children: (progress: SharedValue<number>) => ReactNode;
}) {
  // Modal 显示出来以后才开始动画，不然开头几帧看不到
  const [shown, setShown] = useState(false);
  const { mounted, progress } = usePresence(visible, { speed, ready: shown });
  if (!mounted && shown) setShown(false);
  const backdrop = useAnimatedStyle(() => ({ opacity: progress.get() }));

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onShow={() => setShown(true)}
      onRequestClose={onDismiss}
    >
      {/* Modal 是单独的窗口，Android 上里面的手势要有自己的根 */}
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Animated.View style={[StyleSheet.absoluteFill, backdrop]}>
          {/* 读屏用关闭按钮或返回手势离开，不念遮罩 */}
          <Pressable
            accessible={false}
            importantForAccessibility="no"
            onPress={onDismiss}
            className={cx("flex-1", dim && "bg-ui-bg-overlay")}
          />
        </Animated.View>
        <KeyboardAvoidingView
          enabled={avoidKeyboard}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          pointerEvents="box-none"
          style={{ flex: 1 }}
        >
          <View
            accessibilityViewIsModal
            onAccessibilityEscape={onDismiss}
            pointerEvents="box-none"
            className="flex-1"
          >
            {children(progress)}
          </View>
        </KeyboardAvoidingView>
      </GestureHandlerRootView>
    </Modal>
  );
}
