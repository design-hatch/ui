import { Stack } from "expo-router";
import { useStatusBarStyle } from "@/components/ui/status-bar";
import { JoinedProvider } from "../../joined";

export const unstable_settings = { anchor: "(tabs)" };

/** 能走通的一条流程：首页 → 活动详情 → 报名 → 提交成功 */
export default function SampleLayout() {
  return (
    <JoinedProvider>
      <Stack screenOptions={{ headerShown: false, statusBarStyle: useStatusBarStyle() }} />
    </JoinedProvider>
  );
}
