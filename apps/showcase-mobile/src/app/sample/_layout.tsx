import { Stack } from "expo-router";
import type { ComponentProps } from "react";
import { useStatusBarStyle } from "@/components/ui/status-bar";
import { DetailsProvider, useDetails, useMoveDetails } from "../../details";
import { JoinedProvider } from "../../joined";
import type { SampleTab } from "../../layouts/tabs";
import { TalksProvider } from "../../talks";

export const unstable_settings = { anchor: "(tabs)" };

/** 能走通的两条流程：首页 → 活动详情 → 报名 → 提交成功，消息 → 对话。宽屏上列表和详情并排 */
export default function SampleLayout() {
  return (
    <JoinedProvider>
      <TalksProvider>
        <DetailsProvider>
          <SampleStack />
        </DetailsProvider>
      </TalksProvider>
    </JoinedProvider>
  );
}

function SampleStack() {
  const { moving } = useDetails();
  return (
    <Stack
      layout={(props) => <FollowWidth {...props} />}
      screenOptions={{
        headerShown: false,
        statusBarStyle: useStatusBarStyle(),
        animation: moving ? "none" : "default",
      }}
    />
  );
}

type StackLayoutProps = Parameters<NonNullable<ComponentProps<typeof Stack>["layout"]>>[0];

/** 展开、合上手机时，让打开的详情跟着换地方 */
function FollowWidth({ state, navigation, children }: StackLayoutProps) {
  const tabs = state.routes[0]?.state;
  useMoveDetails({
    tab: (tabs?.routes[tabs.index ?? 0]?.name ?? "index") as SampleTab,
    routes: state.routes,
    reset: (routes) => navigation.reset({ ...state, index: routes.length - 1, routes }),
  });
  return children;
}
