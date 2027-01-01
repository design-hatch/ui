import { BANNERS, POSTS } from "../../samples/data";
import { DISCOVERIES } from "../../samples/discover";
import { soon } from "../../soon";
import { DiscoverPage } from "../discover";
import { DrawerHomePage } from "../drawer-home";
import { HomePage, type HomePageProps } from "../home";
import type { Screens } from "../names";
import { TabFrame } from "./tab-frame";

export const FRAME: Screens<"框架"> = {
  框架_未滚动: () => <Home />,
  框架_已滚动到底: () => <Home startAtEnd />,
  框架_带标签页: () => (
    <TabFrame value="discover">
      <DiscoverPage
        items={DISCOVERIES}
        startScrolled
        onSearch={soon}
        onNotifications={soon}
        onOpen={soon}
        onSave={soon}
      />
    </TabFrame>
  ),
  框架_首次加载: () => <Home loading />,
  框架_侧边抽屉: () => <DrawerHomePage startOpen onSearch={soon} onOpen={soon} onNavigate={soon} />,
};

function Home(props: Pick<HomePageProps, "loading" | "startAtEnd">) {
  return (
    <TabFrame value="index">
      <HomePage
        {...props}
        banners={BANNERS}
        posts={POSTS}
        onSearch={soon}
        onNotifications={soon}
        onOpenBanner={soon}
        onOpenPost={soon}
        onSeeAll={soon}
      />
    </TabFrame>
  );
}
