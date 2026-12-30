import "../global.css";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, useSegments } from "expo-router";
import { View } from "react-native";
import {
  GestureDetector,
  GestureHandlerRootView,
  useTapGesture,
} from "react-native-gesture-handler";
import { useColor } from "@ui/mobile-soft/lib";
import { useStatusBarStyle } from "@ui/mobile-soft/status-bar";
import { Toaster } from "@ui/mobile-soft/toast";
import { BrandScope } from "../sample-app/brand";
import { useDark } from "../theme";

/** 从链接直接打开某一屏时，下面也垫着首页，返回才有地方去 */
export const unstable_settings = { anchor: "index" };

export default function RootLayout() {
  const theme = useDark() ? DarkTheme : DefaultTheme;
  // 换页时露出来的底色
  const background = useColor("bg-page");
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PressCanceller />
      <ThemeProvider value={{ ...theme, colors: { ...theme.colors, background } }}>
        <Stack
          screenOptions={{
            headerShown: false,
            statusBarStyle: useStatusBarStyle(),
            // iOS 26 起默认在哪里右滑都能返回，会抢走滑块、裁剪这些示例的拖动，这里只认左边缘
            fullScreenGestureEnabled: false,
          }}
        />
        <BrandedToaster />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

/** 整个应用只放一个。在示例应用里时，加载的转圈跟着选中的品牌色 */
function BrandedToaster() {
  const [first] = useSegments();
  return (
    <BrandScope enabled={first === "sample"}>
      <Toaster />
    </BrandScope>
  );
}

/**
 * 一个碰不到的空手势，一启动就在。iOS 上手势库靠它在根视图上登记，左滑、长按开始后才能取消这一下点击。
 * 推入的页面里的手势登记不上：那时页面还没接到根视图。没有它，刚打开应用时左滑一行，松手会同时打开这一行
 */
function PressCanceller() {
  const tap = useTapGesture({});
  return (
    <GestureDetector gesture={tap}>
      <View collapsable={false} pointerEvents="none" style={{ position: "absolute" }} />
    </GestureDetector>
  );
}
