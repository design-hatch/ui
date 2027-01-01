import { useSheetDrag } from "@ui/base-native/sheet-drag";
import type { ReactNode } from "react";
import { ScrollView, useWindowDimensions, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated, { type SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Environment } from "../common/environment";
import { motion } from "../common/motion";
import { Overlay } from "../common/overlay";

export type DrawerProps = {
  /** 是不是显示，由使用方控制 */
  visible: boolean;
  /** 点遮罩、往左拖和 Android 返回键都会调用。里面的一项点了要收起的，由那一项自己调 */
  onClose: () => void;
  /** 最上面固定的一块。左右和下面的留白已经有了 */
  header?: ReactNode;
  /** 中间的内容，从上往下排，间隔 4，放不下时滚动。一般是几行 OptionRow，留白用 px-3 */
  children: ReactNode;
  /** 固定在最下面的，从上往下排，间隔 4 */
  footer?: ReactNode;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

/**
 * 侧边抽屉 Drawer：从左边滑入的面板，里面放什么都行。用来放一级入口时，是在超过 5 个、底部标签栏放不下的时候，
 * 两者只用一个。用按钮打开，只有 iOS 可以再加从左边缘右滑
 */
export function Drawer({ visible, onClose, ...panel }: DrawerProps) {
  return (
    <Overlay visible={visible} onDismiss={onClose} speed="slow">
      {(progress) => <Panel {...panel} onClose={onClose} progress={progress} />}
    </Overlay>
  );
}

type PanelProps = Omit<DrawerProps, "visible"> & {
  /** 出现的进度：0 是没出现，1 是完全出现 */
  progress: SharedValue<number>;
};

function Panel({ onClose, progress, header, children, footer, testID }: PanelProps) {
  const insets = useSafeAreaInsets();
  const { width: screen } = useWindowDimensions();
  const width = Math.min(screen - 56, 304 + insets.left);
  const drag = useSheetDrag({ motion, progress, onClose, edge: "left" });

  return (
    <View pointerEvents="box-none" className="flex-1 flex-row">
      <GestureDetector gesture={drag.gesture}>
        <Animated.View onLayout={drag.onLayout} style={[{ width }, drag.style]} testID={testID}>
          <View
            className="flex-1 gap-2 rounded-r-soft-3xl bg-soft-bg-raised pr-4 shadow-soft-lg"
            // 设计稿上是 64 和 40，减去 iPhone 17 的安全区 62 和 34。iPhone Duo 上边没有安全区，至少留 16
            style={{
              paddingTop: Math.max(insets.top + 2, 16),
              paddingBottom: Math.max(insets.bottom + 6, 16),
              paddingLeft: insets.left + 16,
            }}
          >
            {/* 面板是白的，里面的输入框、筛选标签、列表分组据此换成凹陷底色 */}
            <Environment surface="surface">
              {header && <View className="px-3 pb-4">{header}</View>}
              <ScrollView
                bounces={false}
                showsVerticalScrollIndicator={false}
                style={{ flex: 1 }}
                contentContainerStyle={{ gap: 4 }}
              >
                {children}
              </ScrollView>
              {footer && <View className="gap-1">{footer}</View>}
            </Environment>
          </View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}
