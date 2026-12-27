import { useRouter } from "expo-router";
import { useState } from "react";
import type { LoadMoreStatus } from "@/components/ui/load-more";
import { FAVORITES, FavoritesPage } from "../../layouts/favorites";
import { EmptySavedPage } from "../../layouts/no-content";
import { Loaded } from "../../loaded";
import { useNetwork } from "../../network";
import { useOpenItem } from "../../sample-details";
import { useSession } from "../../session";

/** 一次拿这么多条，剩下的往下滚再拿 */
const PAGE = FAVORITES.length;

export default function SavedScreen() {
  const router = useRouter();
  return (
    <Loaded name="saved" title="我的收藏" onBack={router.back}>
      <Saved />
    </Loaded>
  );
}

function Saved() {
  const router = useRouter();
  const { saved } = useSession().account;
  const { request } = useNetwork();
  const [more, setMore] = useState<LoadMoreStatus>("idle");
  const open = useOpenItem();
  if (saved.length === 0)
    return (
      <EmptySavedPage onBack={router.back} onBrowse={() => router.dismissTo("/sample/discover")} />
    );
  return (
    <FavoritesPage
      items={more === "end" ? saved : saved.slice(0, PAGE)}
      loadMore={saved.length > PAGE ? more : "end"}
      onLoadMore={async () => {
        setMore("loading");
        await request("saved-more", 1500).then(
          () => setMore("end"),
          () => setMore("error"),
        );
      }}
      onBack={router.back}
      onSearch={() => router.push("/sample/search")}
      onOpen={open}
    />
  );
}
