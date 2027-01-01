import { useIsFocused, useRouter, useScrollToTop } from "expo-router";
import { useRef } from "react";
import { HomePage } from "../../../layouts/home";
import { useOpenItem } from "../../../sample-app/detail-views";
import { useLoad } from "../../../sample-app/network";
import { BANNERS, POSTS } from "../../../samples/data";
import { soon } from "../../../soon";

export default function HomeScreen() {
  const router = useRouter();
  const open = useOpenItem("index");
  const { status, offline, load } = useLoad("home");
  const ref = useRef<{ scrollToTop: () => void }>(null);
  useScrollToTop(ref);
  return (
    <HomePage
      ref={ref}
      banners={BANNERS}
      posts={POSTS}
      active={useIsFocused()}
      // 首页存着上次的内容，断网时照样能看
      loading={status === "loading" && !offline}
      failed={status === "failed" && !offline}
      offline={offline}
      onRetry={load}
      onSearch={() => router.push("/sample/search")}
      onNotifications={soon}
      onOpenBanner={({ label }) => open({ title: label })}
      onOpenPost={open}
      onSeeAll={soon}
    />
  );
}
