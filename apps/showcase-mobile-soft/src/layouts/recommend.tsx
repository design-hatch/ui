import { type ComponentRef, useRef, useState } from "react";
import { FlatList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { IconButton } from "@ui/mobile-soft/icon-button";
import { SearchIcon } from "@ui/mobile-soft/icons";
import { LoadMore, type LoadMoreStatus } from "@ui/mobile-soft/load-more";
import { PhotoCard } from "../components/photo-card";
import { TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";
import { useScrolled } from "@ui/base-native/scrolled";
import { useSides } from "@ui/mobile-soft/use-sides";
import type { Post } from "./home";

export type RecommendPageProps = {
  items: readonly Post[];
  loadMore: LoadMoreStatus;
  onLoadMore: () => void;
  /** 打开时就停在最下面，对照“加载更多”用 */
  startAtEnd?: boolean;
  onBack?: () => void;
  onSearch: () => void;
  onOpen: (post: Post) => void;
};

const Gap = () => <View className="h-3" />;

/** 设计稿“列表 · 卡片”：要读标题和说明再决定点不点，一条一张卡片 */
export function RecommendPage({
  items,
  loadMore,
  onLoadMore,
  startAtEnd = false,
  onBack,
  onSearch,
  onOpen,
}: RecommendPageProps) {
  const insets = useSafeAreaInsets();
  const sides = useSides(16);
  const { scrolled, onScroll } = useScrolled();
  const list = useRef<ComponentRef<typeof FlatList<Post>>>(null);
  // 只在第一页时停到最下面，后面接上新的一页，滚动位置不跳
  const [firstPage] = useState(items);
  return (
    <View className="flex-1 bg-soft-bg-page">
      <TopBar
        title="为你推荐"
        scrolled={scrolled}
        leading={onBack && <TopBarBack onPress={onBack} />}
        trailing={<IconButton icon={SearchIcon} label="搜索" onPress={onSearch} />}
      />
      <FlatList
        ref={list}
        data={items}
        keyExtractor={(post) => post.title}
        renderItem={({ item }) => <PhotoCard {...item} onPress={() => onOpen(item)} />}
        ItemSeparatorComponent={Gap}
        ListFooterComponent={
          <View className="pt-3">
            <LoadMore status={loadMore} onRetry={onLoadMore} />
          </View>
        }
        // 离底部还有一屏时就去加载
        onEndReachedThreshold={1}
        onEndReached={() => {
          if (loadMore === "idle") onLoadMore();
        }}
        onScroll={onScroll}
        onContentSizeChange={
          startAtEnd && items === firstPage
            ? () => list.current?.getScrollResponder()?.scrollToEnd({ animated: false })
            : undefined
        }
        contentContainerStyle={{
          paddingTop: 8,
          ...sides,
          paddingBottom: insets.bottom,
        }}
      />
    </View>
  );
}
