import type { ReactNode } from "react";
import { View } from "react-native";
import { Environment } from "./environment";
import { cx } from "./lib";

export type FloatingBarProps = {
  /** 条里的每一项，例如几个 BottomBarItem */
  children: ReactNode;
  /** 条的类名，例如宽度、每一项之间的间隔 */
  className?: string;
};

/**
 * 悬浮在页面底部的胶囊条 FloatingBar：里面每一项高 52，从左往右排。底部标签栏用它；
 * 应用要在底部悬浮一排操作时，放进 variant 为 floating 的 BottomBar 里
 */
export function FloatingBar({ children, className }: FloatingBarProps) {
  return (
    <View
      className={cx(
        "min-h-16 flex-row items-center gap-0.5 rounded-soft-full bg-soft-bg-raised p-1.5 shadow-soft-lg",
        className,
      )}
    >
      <Environment surface="surface">{children}</Environment>
    </View>
  );
}
