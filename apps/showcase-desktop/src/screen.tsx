import { useRouter } from "@tanstack/react-router";
import { type ReactNode, useEffect, useState } from "react";
import { SCREENS } from "./layouts/catalog";
import type { ScreenName } from "./layouts/names";
import { type Kept, KeptContext } from "./layouts/use-kept";
import { useInactive } from "./inactive";
import { useChosenPlatform } from "./platform";
import { PlatformScope } from "./platform-scope";
import { useTellScreen } from "./stage/frame";
import { setupOf } from "./stage/screen-setup";

/** 每条历史记录一份，后退、前进回来时搜索词、选中的还在 */
const visits = new Map<string, Kept>();

/** 按打开时的那条历史记录给，之后不再换 */
function KeptScreen({ children }: { children: ReactNode }) {
  const { history } = useRouter();
  const [kept] = useState(() => {
    const visit = history.location.state.__TSR_key;
    const before = (visit && visits.get(visit)) || new Map();
    // 不经过路由、直接改网址换过来的没有编号，不存：几屏共用一份，会拿到别的屏同名的东西
    if (visit) visits.set(visit, before);
    return before;
  });
  // 还在这一屏，只是换掉了这条历史记录，编号跟着变了，例如换平台：回来时还认得这一份
  useEffect(() => {
    const { pathname } = history.location;
    return history.subscribe(({ location, action }) => {
      const visit = location.state.__TSR_key;
      if (visit && action.type === "REPLACE" && location.pathname === pathname)
        visits.set(visit, kept);
    });
  }, [history, kept]);
  return <KeptContext value={kept}>{children}</KeptContext>;
}

/** 一屏页面本身，铺满打开它的窗口。浏览器、台子里的框、以后真的桌面外壳都打开这一个 */
export function Screen({ name }: { name: ScreenName }) {
  const setup = setupOf(name);
  const chosen = useChosenPlatform(setup.platform);
  const inactive = useInactive() === "1";
  useTellScreen(name);
  const Page = SCREENS[name];
  return (
    <PlatformScope platform={setup.platformFixed && setup.platform ? setup.platform : chosen}>
      <div data-window-inactive={inactive ? "" : undefined} className="h-dvh overflow-clip">
        {/* 换一屏时重新来过，不带着上一屏选中的行 */}
        {Page ? (
          <KeptScreen key={name}>
            <Page />
          </KeptScreen>
        ) : (
          <p className="flex h-full items-center justify-center text-ui-md text-ui-text-secondary">
            “{name}”还没做
          </p>
        )}
      </div>
    </PlatformScope>
  );
}
