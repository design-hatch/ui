import { useScrollToTop } from "expo-router";
import { useRef } from "react";
import { DiscoverPage } from "../../../layouts/discover";
import { soon } from "../../../soon";

export default function DiscoverScreen() {
  const ref = useRef<{ scrollToTop: () => void }>(null);
  useScrollToTop(ref);
  return (
    <DiscoverPage ref={ref} onSearch={soon} onNotifications={soon} onOpen={soon} onSave={soon} />
  );
}
