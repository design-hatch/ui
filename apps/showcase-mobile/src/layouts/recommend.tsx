import { type ComponentRef, useRef, useState } from "react";
import { FlatList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SearchIcon } from "@/components/ui/icons";
import { LoadMore, type LoadMoreStatus } from "@/components/ui/load-more";
import { PhotoCard } from "@/components/ui/photo-card";
import { TopBar } from "@/components/ui/top-bar";
import { useScrolled } from "@/components/ui/use-scrolled";
import { useSides } from "@/components/ui/use-sides";
import type { Post } from "./home";

/** 往下接着加载的一页。设计稿没画，内容取自别的几屏 */
export const OLDER_POSTS: readonly Post[] = [
  {
    image: require("../../assets/photos/hiking-gear.jpg"),
    title: "第一次徒步带什么",
    description: "一张清单，照着装包就行。",
    tag: "文章",
    meta: "12月9日",
  },
  {
    image: require("../../assets/photos/riverside.jpg"),
    title: "滨江步道",
    description: "4.8 分，全天开放，从滨江公园走过去 25 分钟。",
    tag: "地点",
    meta: "12月7日",
  },
  {
    image: require("../../assets/photos/coffee-pastry.jpg"),
    title: "周末早餐",
    description: "十九张照片，都是在家就能做的搭配。",
    tag: "图集",
    meta: "12月5日",
  },
];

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
    <View className="flex-1 bg-ui-bg-page">
      <TopBar
        title="为你推荐"
        scrolled={scrolled}
        onBack={onBack}
        actions={[{ icon: SearchIcon, label: "搜索", onPress: onSearch }]}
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
