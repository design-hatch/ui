import { Stack } from "expo-router";
import type { ComponentProps } from "react";
import { useStatusBarStyle } from "@/components/ui/status-bar";
import { BrandScope } from "../../sample-app/brand";
import { DetailsProvider, useDetails, useMoveDetails } from "../../sample-app/details";
import { NetworkProvider } from "../../sample-app/network";
import { SessionProvider } from "../../sample-app/session";
import { TalksProvider } from "../../sample-app/talks";
import type { SampleTab } from "../../samples/tabs";

export const unstable_settings = { anchor: "(tabs)" };

/**
 * 能走通的示例应用：登录和退出，搜索、详情、报名、评论和收藏，消息和对话，资料、设置和帮助。
 * 宽屏上列表和详情并排。品牌色、从哪开始和网络情形是入口页里选的
 */
export default function SampleLayout() {
  return (
    <BrandScope>
      <NetworkProvider>
        <SessionProvider>
          <TalksProvider>
            <DetailsProvider>
              <SampleStack />
            </DetailsProvider>
          </TalksProvider>
        </SessionProvider>
      </NetworkProvider>
    </BrandScope>
  );
}

function SampleStack() {
  const { moving } = useDetails();
  const statusBarStyle = useStatusBarStyle();
  return (
    <Stack
      layout={(props) => <FollowWidth {...props} />}
      screenOptions={({ route }) => ({
        headerShown: false,
        statusBarStyle,
        // 登录左上角是关闭，从下面出来
        animation: moving ? "none" : route.name === "login" ? "slide_from_bottom" : "default",
      })}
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
