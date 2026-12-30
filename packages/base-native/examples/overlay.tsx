import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import type { Motion } from "../src/motion";
import type { OverlayComponent } from "../src/overlay";
import type { UseSheetDrag } from "../src/sheet-drag";

// 用法示例，只做类型检查，不打进包。3A 实现以后把下面三行换成真的引用。
declare const Overlay: OverlayComponent;
declare const useSheetDrag: UseSheetDrag;
/** 组件库自己的那一份，来自它的 motion.ts */
declare const motion: Motion;

/** 组件库画的遮罩：一层铺满的半透明底色。第二套想换成别的深浅，只改这里 */
function Backdrop() {
  return <View style={{ flex: 1 }} />;
}

type DialogProps = {
  visible: boolean;
  title: string;
  /** 次要按钮做的事，返回键也算它 */
  onCancel?: () => void;
  children: ReactNode;
};

/** 对话框：点遮罩不关闭，所以不传 onDismiss，只传 onBack。两套只有里面的排法不同 */
export function Dialog({ visible, title, onCancel, children }: DialogProps) {
  return (
    <Overlay
      visible={visible}
      motion={motion}
      backdrop={<Backdrop />}
      onBack={onCancel}
      avoidKeyboard
    >
      {(progress) => (
        <DialogCard progress={progress}>
          {/* 第一套标题居中、按钮等宽，第二套标题居左、按钮靠右：都写在这里面 */}
          <Text accessibilityRole="header">{title}</Text>
          {children}
        </DialogCard>
      )}
    </Overlay>
  );
}

/** 怎么出现由组件库写：这里是淡入，同时从 95% 放大 */
function DialogCard({
  progress,
  children,
}: {
  progress: SharedValue<number>;
  children: ReactNode;
}) {
  const pop = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [{ scale: 0.95 + progress.get() * 0.05 }],
  }));
  return <Animated.View style={pop}>{children}</Animated.View>;
}

type SheetProps = {
  visible: boolean;
  /** 不传就是必须选里面的一个按钮：点别处不收起，也不能拖 */
  onClose?: () => void;
  /** 完全收起以后，例如接着打开系统相册 */
  onClosed?: () => void;
  title: string;
  children: ReactNode;
};

/** 底部弹层：从底边滑入，用 slow；点遮罩、返回键和下拉都是关闭 */
export function BottomSheet({ visible, onClose, onClosed, title, children }: SheetProps) {
  return (
    <Overlay
      visible={visible}
      motion={motion}
      speed="slow"
      backdrop={<Backdrop />}
      onDismiss={onClose}
      onClosed={onClosed}
      avoidKeyboard
    >
      {(progress) => (
        <SheetPanel progress={progress} title={title} onClose={onClose}>
          {children}
        </SheetPanel>
      )}
    </Overlay>
  );
}

function SheetPanel({
  progress,
  title,
  onClose,
  children,
}: Pick<SheetProps, "title" | "onClose" | "children"> & { progress: SharedValue<number> }) {
  const drag = useSheetDrag({
    motion,
    progress,
    onClose: () => onClose?.(),
    enabled: onClose !== undefined,
  });
  return (
    <View pointerEvents="box-none" style={{ flex: 1, justifyContent: "flex-end" }}>
      <Animated.View onLayout={drag.onLayout} style={drag.style}>
        {/* 只有标题这一块能拖。第一套在标题上面画拖动条，第二套在标题下面画细线：都写在这里面 */}
        <GestureDetector gesture={drag.gesture}>
          <View collapsable={false}>
            <Text accessibilityRole="header">{title}</Text>
          </View>
        </GestureDetector>
        {children}
      </Animated.View>
    </View>
  );
}

/** 侧边抽屉用同一个 hook，换一条边；整个面板都能拖 */
export function DrawerPanel({
  progress,
  onClose,
  children,
}: {
  progress: SharedValue<number>;
  onClose: () => void;
  children: ReactNode;
}) {
  const drag = useSheetDrag({ motion, progress, onClose, edge: "left" });
  return (
    <GestureDetector gesture={drag.gesture}>
      <Animated.View onLayout={drag.onLayout} style={drag.style}>
        {children}
      </Animated.View>
    </GestureDetector>
  );
}
