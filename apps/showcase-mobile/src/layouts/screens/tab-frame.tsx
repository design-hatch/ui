import type { ReactNode } from "react";
import { View } from "react-native";
import { TabBar } from "@/components/ui/tab-bar";
import { type SampleTab, TABS } from "../../samples/tabs";
import { soon } from "../../soon";

/** 单独看一级页面时，在下面放上底部标签栏。走流程时由路由放 */
export function TabFrame({ value, children }: { value: SampleTab; children: ReactNode }) {
  return (
    <View className="flex-1">
      {children}
      <TabBar
        items={TABS}
        value={value}
        onValueChange={soon}
        className="absolute inset-x-0 bottom-0"
      />
    </View>
  );
}
