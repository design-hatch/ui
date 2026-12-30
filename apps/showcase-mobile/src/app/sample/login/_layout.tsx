import { Stack } from "expo-router";
import { useStatusBarStyle } from "@ui/mobile-soft/status-bar";

export const unstable_settings = { anchor: "index" };

/** 登录自成一层：走到第几页都能一起关掉，回到登录前的地方 */
export default function LoginLayout() {
  return <Stack screenOptions={{ headerShown: false, statusBarStyle: useStatusBarStyle() }} />;
}
