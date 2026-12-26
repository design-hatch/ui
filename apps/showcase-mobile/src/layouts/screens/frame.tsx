import { soon } from "../../soon";
import { DiscoverPage } from "../discover";
import { DrawerHomePage } from "../drawer-home";
import { HomePage, type HomePageProps } from "../home";
import type { Screens } from "../names";
import { BANNERS, POSTS } from "../sample-data";
import { TabFrame } from "../tab-frame";

export const FRAME: Screens<"框架"> = {
  框架_未滚动: () => <Home />,
  框架_已滚动到底: () => <Home startAtEnd />,
  框架_带标签页: () => (
    <TabFrame value="discover">
      <DiscoverPage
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
