import { type ComponentRef, useRef, useState } from "react";
import type { ImageSourcePropType, SectionList } from "react-native";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FlatList, type FlatListSection } from "@/components/ui/flat-list";
import { SearchIcon } from "@/components/ui/icons";
import type { LoadMoreStatus } from "@/components/ui/load-more";
import { PhotoItem } from "@/components/ui/photo-item";
import { TopBar } from "@/components/ui/top-bar";
import { useScrolled } from "@/components/ui/use-scrolled";

export type Favorite = {
  image: ImageSourcePropType;
  title: string;
  description: string;
  meta: string;
};

export const FAVORITES: readonly Favorite[] = [
  {
    image: require("../../assets/photos/hill-trail.jpg"),
    title: "周末徒步路线",
    description: "滨江公园到青山，全程 8 公里",
    meta: "2 小时前收藏",
  },
  {
    image: require("../../assets/photos/window-flowers.jpg"),
    title: "冬天的窗台植物",
    description: "六种耐寒又好养的绿植",
    meta: "昨天收藏",
  },
  {
    image: require("../../assets/photos/baked-bread.jpg"),
    title: "一小时学会烤面包",
    description: "材料都能在超市买到",
    meta: "12月21日收藏",
  },
  {
    image: require("../../assets/photos/old-town.jpg"),
    title: "老城区散步地图",
    description: "五条不用爬坡的路线",
    meta: "12月20日收藏",
  },
  {
    image: require("../../assets/photos/pour-over-coffee.jpg"),
    title: "手冲咖啡入门",
    description: "从选豆到冲泡，一次讲清",
    meta: "12月18日收藏",
  },
  {
    image: require("../../assets/photos/jar-lamp.jpg"),
    title: "旧物改造小课堂",
    description: "把玻璃罐变成一盏夜灯",
    meta: "12月15日收藏",
  },
  {
    image: require("../../assets/photos/winter-market.jpg"),
    title: "江边的冬日市集",
    description: "周末上午九点到下午五点",
    meta: "12月12日收藏",
  },
];

/** 往下接着加载的一页。设计稿没画，内容取自别的几屏 */
export const OLDER_FAVORITES: readonly Favorite[] = [
  {
    image: require("../../assets/photos/hiking-gear.jpg"),
    title: "第一次徒步带什么",
    description: "一张清单，照着装包就行",
    meta: "12月9日收藏",
  },
  {
    image: require("../../assets/photos/riverside.jpg"),
    title: "滨江步道",
    description: "4.8 分，步行 25 分钟",
    meta: "12月7日收藏",
  },
  {
    image: require("../../assets/photos/evening-run.jpg"),
    title: "城市夜跑 5 公里",
    description: "体育馆西门，步行 12 分钟",
    meta: "12月5日收藏",
  },
  {
    image: require("../../assets/photos/pottery-wheel.jpg"),
    title: "亲子陶艺体验",
    description: "社区活动中心，步行 9 分钟",
    meta: "12月2日收藏",
  },
];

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
    <View className="flex-1 bg-ui-bg-surface">
      <TopBar
        surface
        title="我的收藏"
        scrolled={scrolled}
        onBack={onBack}
        actions={[{ icon: SearchIcon, label: "搜索", onPress: onSearch }]}
      />
      <FlatList
        ref={list}
        data={items}
        keyExtractor={(item) => item.title}
        divider="inset-image"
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
