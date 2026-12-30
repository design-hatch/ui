import { type ReactNode, useState } from "react";
import { Modal, ScrollView, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@ui/mobile-soft/button";
import { InPage } from "./pane";

/**
 * 自己会滚动的组件放在这里看：左右铺满、固定高度。里面的列表要打开 nestedScrollEnabled。
 * iOS 上，列表滚到顶后继续下拉，动的是外面的展示页，列表收不到这个手势。
 * 所以要试下拉刷新，得点“整页看”。
 */
export function ScrollFrame({ height, children }: { height: number; children: ReactNode }) {
  const [full, setFull] = useState(false);
  const insets = useSafeAreaInsets();
  return (
    <>
      <View
        className="-mx-4 overflow-hidden border-y border-soft-border-default"
        style={{ height }}
      >
        {/* 虚拟列表发现外面也是竖着滚的会报错。这里高度固定，没有那个问题，所以不让它知道 */}
        <ScrollView.Context value={null}>{!full && <InPage>{children}</InPage>}</ScrollView.Context>
      </View>
      <Button variant="ghost" size="sm" label="整页看" onPress={() => setFull(true)} />
      <Modal visible={full} animationType="slide" onRequestClose={() => setFull(false)}>
        {/* Modal 是单独的窗口，Android 上里面的手势要有自己的根 */}
        <GestureHandlerRootView style={{ flex: 1 }}>
          <View className="flex-1 bg-soft-bg-page" style={{ paddingTop: insets.top }}>
            <Button
              variant="ghost"
              size="sm"
              label="关闭"
              className="m-2 self-start"
              onPress={() => setFull(false)}
            />
            <View className="flex-1">{full && children}</View>
          </View>
        </GestureHandlerRootView>
      </Modal>
    </>
  );
}
