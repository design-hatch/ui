import { useIsFocused, useSegments } from "expo-router";
import { type BottomTabBarProps, type BottomTabNavigationOptions, Tabs } from "expo-router/js-tabs";
import { type ReactNode, useState } from "react";
import { Easing } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { OverlayScope } from "@ui/base-native/overlay";
import { PictureStatusBar } from "@ui/mobile-soft/status-bar";
import { TabBar } from "@ui/mobile-soft/tab-bar";
import { NoDetail, SampleDetail } from "../../../sample-app/detail-views";
import { useDetails } from "../../../sample-app/details";
import { useSession } from "../../../sample-app/session";
import { useTalks } from "../../../sample-app/talks";
import { TwoPane } from "../../../sample-app/two-pane";
import { type SampleTab, TABS } from "../../../samples/tabs";

/** 一级页面。页面由导航库管，标签栏用组件，换页的过渡照 design/mobile/README.md 的动效表配。宽屏上右边一栏放点开的详情 */
export default function SampleTabsLayout() {
  const still = useReducedMotion();
  const current = useCurrentTab();
  const { opened } = useDetails();
  const { top } = useSafeAreaInsets();
  const [covered, setCovered] = useState(true);
  const detail = opened[current];
  return (
    <>
      <PictureStatusBar onPicture={detail?.name === "activity" && covered && top === 0} />
      <TwoPane
        detail={detail ? <SampleDetail detail={detail} onCoverChange={setCovered} /> : <NoDetail />}
        list={
          <Tabs
            tabBar={(props) => <SampleTabBar {...props} />}
            screenLayout={({ children }) => <TabScope>{children}</TabScope>}
            screenOptions={({ route, navigation }) => ({
              headerShown: false,
              transitionSpec: {
                animation: "timing",
                // 换页以后导航库才来读，那时才知道这一页是进来还是离开
                get config() {
                  return navigation.isFocused() ? ENTER : EXIT;
                },
              },
              sceneStyleInterpolator: slide(still ? 0 : route.name === current ? 16 : 8),
            })}
          >
            {TABS.map(({ value }) => (
              <Tabs.Screen key={value} name={value} />
            ))}
          </Tabs>
        }
      />
    </>
  );
}

/** 换到别的标签、打开别的页面时，先收起这一页开着的浮层 */
function TabScope({ children }: { children: ReactNode }) {
  return <OverlayScope active={useIsFocused()}>{children}</OverlayScope>;
}

/** 正在看哪个标签。上面盖着别的页面时，还是原来那一个 */
function useCurrentTab() {
  const segments = useSegments() as string[];
  // 从 (tabs) 往后找，不数第几段：这个文件夹搬到别的层级也不会取错。改了文件夹的名字，这里要一起改
  const at = segments.indexOf("(tabs)");
  const tab = at < 0 ? undefined : (segments[at + 1] ?? "index");
  const [last, setLast] = useState(tab ?? "index");
  const current = tab ?? last;
  if (current !== last) setLast(current);
  return current as SampleTab;
}

// 和 motion.ts 里的 enter、exit 一致。导航库用的是 React Native 自带的动画，不能直接引用
const ENTER = { duration: 200, easing: Easing.bezier(0, 0, 0, 1) };
const EXIT = { duration: 100, easing: Easing.bezier(0.3, 0, 1, 1) };

/** 进来的一页从切换的方向移入 16 并淡入，离开的一页往反方向让开 8 并淡出。progress 在左边是 -1，正在看是 0，在右边是 1 */
const slide =
  (distance: number): BottomTabNavigationOptions["sceneStyleInterpolator"] =>
  ({ current: { progress } }) => ({
    sceneStyle: {
      opacity: progress.interpolate({ inputRange: [-1, 0, 1], outputRange: [0, 1, 0] }),
      transform: [
        {
          translateX: progress.interpolate({
            inputRange: [-1, 0, 1],
            outputRange: [-distance, 0, distance],
          }),
        },
      ],
    },
  });

function SampleTabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const { signedIn, need } = useSession();
  const { messages } = useTalks();
  const current = state.routes[state.index];
  const press = (value: SampleTab) => {
    const route = state.routes.find(({ name }) => name === value);
    if (!route) return;
    // 没登录看不了消息：停在原处，直接打开登录，登录完再换过去
    if (value === "messages" && !signedIn) return need(() => navigateToTab(route.key));
    // 页面里的 useScrollToTop 靠这个通知回到顶部
    const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
    if (route !== current && !event.defaultPrevented) navigateToTab(route.key);
  };
  return (
    <TabBar
      // 没登录，或者没有对话，就没有未读
      items={
        signedIn && messages.length > 0 ? TABS : TABS.map((tab) => ({ ...tab, unread: undefined }))
      }
      value={current?.name as SampleTab}
      onValueChange={press}
      onReselect={press}
      className="absolute inset-x-0 bottom-0"
    />
  );
}
