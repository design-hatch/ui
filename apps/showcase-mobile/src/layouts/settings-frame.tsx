import type { ReactNode } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TopBar } from "@/components/ui/top-bar";
import { useScrolled } from "@/components/ui/use-scrolled";
import { useSides } from "@/components/ui/use-sides";

/** 设置类页面共用的骨架：一组一组的列表，点了立即生效，没有“保存” */
export function SettingsFrame({
  title,
  onBack,
  footer,
  children,
}: {
  title: string;
  onBack: () => void;
  /** 固定在底部的操作栏，自己让出底部安全区 */
  footer?: ReactNode;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const sides = useSides(16);
  const { scrolled, onScroll } = useScrolled();
  return (
    <View className="flex-1 bg-ui-bg-page">
      <TopBar title={title} onBack={onBack} scrolled={scrolled} />
      <ScrollView
        onScroll={onScroll}
        // 页面里的弹层带输入框时，键盘开着也能一下点到弹层里的按钮
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          // 内容少时也占满，页尾才贴得到底
          flexGrow: 1,
          gap: 24,
          ...sides,
          paddingTop: 8,
          paddingBottom: footer ? 16 : Math.max(insets.bottom, 16),
        }}
      >
        {children}
      </ScrollView>
      {footer}
    </View>
  );
}
