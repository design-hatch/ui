import type { ReactNode } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Page } from "@ui/mobile-soft/page";
import { TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";

/** 设置类页面共用的骨架：一组一组的列表，点了立即生效，没有“保存” */
export function SettingsFrame({
  title,
  onBack,
  footer,
  children,
}: {
  title: string;
  onBack: () => void;
  /** 固定在底部的一块，例如 components/action-bars 里的操作栏 */
  footer?: ReactNode;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Page
      header={<TopBar title={title} leading={<TopBarBack onPress={onBack} />} />}
      footer={footer}
      contentStyle={{ paddingTop: 8, paddingBottom: footer ? 16 : Math.max(insets.bottom, 16) }}
    >
      {children}
    </Page>
  );
}
