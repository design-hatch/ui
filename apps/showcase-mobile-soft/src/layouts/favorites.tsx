import { type ComponentRef, useRef, useState } from "react";
import type { ImageSourcePropType, SectionList } from "react-native";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FlatList, type FlatListSection } from "@ui/mobile-soft/flat-list";
import { IconButton } from "@ui/mobile-soft/icon-button";
import { SearchIcon } from "@ui/mobile-soft/icons";
import type { LoadMoreStatus } from "@ui/mobile-soft/load-more";
import { PhotoItem } from "../components/photo-item";
import { TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";
import { useScrolled } from "@ui/base-native/scrolled";

export type Favorite = {
  image: ImageSourcePropType;
  title: string;
  description: string;
  meta: string;
};

export type FavoritesPageProps = {
  items: readonly Favorite[];
  loadMore: LoadMoreStatus;
  onLoadMore: () => void;
  /** 打开时就停在最下面，对照“加载更多”用 */
  startAtEnd?: boolean;
  onBack?: () => void;
  onSearch: () => void;
  onOpen: (item: Favorite) => void;
};

/** 设计稿“列表 · 通栏”：条目多、会一直往下加载，左右铺满，整屏换成白底 */
export function FavoritesPage({
  items,
  loadMore,
  onLoadMore,
  startAtEnd = false,
  onBack,
  onSearch,
  onOpen,
}: FavoritesPageProps) {
  const insets = useSafeAreaInsets();
  const { scrolled, onScroll } = useScrolled();
  const list = useRef<ComponentRef<typeof SectionList<Favorite, FlatListSection<Favorite>>>>(null);
  // 只在第一页时停到最下面，后面接上新的一页，滚动位置不跳
  const [firstPage] = useState(items);
  return (
    <View className="flex-1 bg-soft-bg-surface">
      <TopBar
        surface="surface"
        title="我的收藏"
        scrolled={scrolled}
        leading={onBack && <TopBarBack onPress={onBack} />}
        trailing={<IconButton icon={SearchIcon} label="搜索" onPress={onSearch} />}
      />
      <FlatList
        ref={list}
        data={items}
        keyExtractor={(item) => item.title}
        divider={100}
        renderItem={({ item }) => <PhotoItem {...item} onPress={() => onOpen(item)} />}
        loadMore={loadMore}
        onLoadMore={onLoadMore}
        onScroll={onScroll}
        onContentSizeChange={
          startAtEnd && items === firstPage
            ? () => list.current?.getScrollResponder()?.scrollToEnd({ animated: false })
            : undefined
        }
        contentContainerStyle={{ paddingBottom: insets.bottom }}
      />
    </View>
  );
}
