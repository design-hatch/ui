import type { ReactNode } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { BottomBarProps } from "@/components/ui/bottom-bar";
import { Page } from "@/components/ui/page";

/** 设置类页面共用的骨架：一组一组的列表，点了立即生效，没有“保存” */
export function SettingsFrame({
  title,
  onBack,
  bottom,
  children,
}: {
  title: string;
  onBack: () => void;
  /** 固定在底部的操作栏 */
  bottom?: BottomBarProps;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Page
      bar={{ title, onBack }}
      bottom={bottom}
      contentStyle={{ paddingTop: 8, paddingBottom: bottom ? 16 : Math.max(insets.bottom, 16) }}
    >
      {children}
    </Page>
  );
}
