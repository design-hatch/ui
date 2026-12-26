import { useIsFocused, useScrollToTop } from "expo-router";
import { useRef } from "react";
import { useOpenDetail } from "../../../details";
import { HomePage } from "../../../layouts/home";
import { BANNERS, POSTS } from "../../../layouts/sample-data";
import { soon } from "../../../soon";

export default function HomeScreen() {
  const open = useOpenDetail("index");
  const ref = useRef<{ scrollToTop: () => void }>(null);
  useScrollToTop(ref);
  const openActivity = () => open({ name: "activity" });
  return (
    <HomePage
      ref={ref}
      banners={BANNERS}
      posts={POSTS}
      active={useIsFocused()}
      onSearch={soon}
      onNotifications={soon}
      // 只做了徒步这一个活动的详情
      onOpenBanner={(banner) => (banner === BANNERS[0] ? openActivity() : soon())}
      onOpenPost={(post) => (post === POSTS[0] ? openActivity() : soon())}
      onSeeAll={soon}
    />
  );
}
