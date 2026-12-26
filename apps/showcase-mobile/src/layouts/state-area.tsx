import type { ReactNode } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSides } from "@/components/ui/use-sides";

/** 顶部栏下面剩余的地方，整页状态停在中间偏上：底部除了安全区再多留 48 */
export function StateArea({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const sides = useSides();
  return (
    <View className="flex-1 justify-center" style={{ ...sides, paddingBottom: insets.bottom + 48 }}>
      {children}
    </View>
  );
}
