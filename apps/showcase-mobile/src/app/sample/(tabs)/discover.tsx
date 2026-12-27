import { useRouter, useScrollToTop } from "expo-router";
import { useRef } from "react";
import { DiscoverPage } from "../../../layouts/discover";
import { useOpenItem } from "../../../sample-details";
import { useSaved } from "../../../session";
import { soon } from "../../../soon";

export default function DiscoverScreen() {
  const router = useRouter();
  const { isSaved, toggle } = useSaved();
  const ref = useRef<{ scrollToTop: () => void }>(null);
  useScrollToTop(ref);
  return (
    <DiscoverPage
      ref={ref}
      isSaved={isSaved}
      onSearch={() => router.push("/sample/search")}
      onNotifications={soon}
      onOpen={useOpenItem("discover")}
      onSave={toggle}
    />
  );
}
