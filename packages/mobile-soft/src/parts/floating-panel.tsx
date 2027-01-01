import type { ReactNode } from "react";
import { View } from "react-native";
import { cx } from "../common/lib";

export type FloatingPanelProps = {
  /** 圆角，两层影子都要用，所以单独传 */
  rounded: string;
  /** 底色和排布 */
  className?: string;
  /** 面板里的内容 */
  children: ReactNode;
};

/**
 * 浮在内容上方的小面板：大影子再叠一层小影子，压在白卡片上才看得清边缘。
 * 轻提示、气泡提示和遮挡操作的加载框共用
 */
export function FloatingPanel({ rounded, className, children }: FloatingPanelProps) {
  return (
    <View className={cx("shadow-soft-lg", rounded)}>
      {/* 小影子只取它的偏移和模糊，颜色用大影子的 */}
      <View
        className={cx("shadow-soft-sm shadow-(color:--soft-shadow-lg-color)", rounded, className)}
      >
        {children}
      </View>
    </View>
  );
}
