import { useRouter, useScrollToTop } from "expo-router";
import { useRef } from "react";
import { DiscoverPage } from "../../../layouts/discover";
import { useOpenItem } from "../../../sample-app/detail-views";
import { useSaved } from "../../../sample-app/session";
import { DISCOVERIES } from "../../../samples/discover";
import { soon } from "../../../soon";

export default function DiscoverScreen() {
  const router = useRouter();
  const { isSaved, toggle } = useSaved();
  const ref = useRef<{ scrollToTop: () => void }>(null);
  useScrollToTop(ref);
  return (
    <DiscoverPage
      ref={ref}
      items={DISCOVERIES}
      isSaved={isSaved}
      onSearch={() => router.push("/sample/search")}
      onNotifications={soon}
      onOpen={useOpenItem("discover")}
      onSave={toggle}
    />
  );
}
