import "../global.css";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useColor } from "@/components/ui/lib";
import { Toaster } from "@/components/ui/toast";
import { useStatusBarStyle } from "../status-bar";
import { useDark } from "../theme";

/** 从链接直接打开某一屏时，下面也垫着首页，返回才有地方去 */
export const unstable_settings = { anchor: "index" };

export default function RootLayout() {
  const theme = useDark() ? DarkTheme : DefaultTheme;
  // 换页时露出来的底色
  const background = useColor("bg-page");
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={{ ...theme, colors: { ...theme.colors, background } }}>
        <Stack
          screenOptions={{
            headerShown: false,
            statusBarStyle: useStatusBarStyle(),
            // iOS 26 起默认在哪里右滑都能返回，会抢走滑块、裁剪这些示例的拖动，这里只认左边缘
            fullScreenGestureEnabled: false,
          }}
        />
        <Toaster />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
