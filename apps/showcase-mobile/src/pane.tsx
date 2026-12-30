import { type ReactNode, useMemo } from "react";
import {
  type EdgeInsets,
  SafeAreaFrameContext,
  SafeAreaInsetsContext,
  useSafeAreaFrame,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { WIDEST } from "@ui/mobile-soft/use-sides";

/** 屏幕上的一块：里面的组件按这里写的宽和安全区排，不按整个屏幕 */
export function Pane({
  width,
  insets,
  children,
}: {
  width: number;
  insets: EdgeInsets;
  children: ReactNode;
}) {
  const screen = useSafeAreaFrame();
  const frame = useMemo(() => ({ ...screen, width }), [screen, width]);
  return (
    <SafeAreaFrameContext value={frame}>
      <SafeAreaInsetsContext value={insets}>{children}</SafeAreaInsetsContext>
    </SafeAreaFrameContext>
  );
}

const NO_INSETS = { top: 0, right: 0, bottom: 0, left: 0 };

/** 本来铺满屏幕的组件，排在示例页中间时用：和示例页的内容一样宽，不用再让出安全区 */
export function InPage({ children }: { children: ReactNode }) {
  const { width } = useSafeAreaFrame();
  const { left, right } = useSafeAreaInsets();
  return (
    <Pane width={Math.min(width - left - right, WIDEST)} insets={NO_INSETS}>
      {children}
    </Pane>
  );
}
