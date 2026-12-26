import { FlatList, type ImageSourcePropType, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Card } from "@/components/ui/card";
import { PlusIcon } from "@/components/ui/icons";
import { TopBar } from "@/components/ui/top-bar";
import { useScrolled } from "@/components/ui/use-scrolled";
import { useSides } from "@/components/ui/use-sides";

export type Album = { image: ImageSourcePropType; title: string; count: number };

export const ALBUMS: readonly Album[] = [
  { image: require("../../assets/photos/riverside.jpg"), title: "江边散步", count: 48 },
  { image: require("../../assets/photos/vegetable-market.jpg"), title: "逛菜市场", count: 26 },
  { image: require("../../assets/photos/rainy-street.jpg"), title: "雨后的街", count: 35 },
  { image: require("../../assets/photos/friends-back.jpg"), title: "毕业旅行", count: 112 },
  { image: require("../../assets/photos/fallen-leaves.jpg"), title: "秋天的落叶", count: 64 },
  { image: require("../../assets/photos/coffee-pastry.jpg"), title: "周末早餐", count: 19 },
  { image: require("../../assets/photos/window-flowers.jpg"), title: "窗台的花", count: 22 },
  { image: require("../../assets/photos/city-night.jpg"), title: "城市夜景", count: 41 },
];

const GAP = 12;

export type AlbumsPageProps = {
  albums: readonly Album[];
  onBack?: () => void;
  onAdd: () => void;
  onOpen: (album: Album) => void;
};

/** 设计稿“列表 · 宫格”：以图片为主，一行两张卡片 */
export function AlbumsPage({ albums, onBack, onAdd, onOpen }: AlbumsPageProps) {
  const insets = useSafeAreaInsets();
  const sides = useSides(16);
  const { scrolled, onScroll } = useScrolled();
  return (
    <View className="flex-1 bg-ui-bg-page">
      <TopBar
        title="相册"
        scrolled={scrolled}
        onBack={onBack}
        actions={[{ icon: PlusIcon, label: "新建相册", onPress: onAdd }]}
      />
      <FlatList
        data={albums}
        numColumns={2}
        keyExtractor={(album) => album.title}
        renderItem={({ item }) => (
          <Card
            image={item.image}
            imageHeight={132}
            title={item.title}
            meta={`${item.count} 张`}
            onPress={() => onOpen(item)}
            className="flex-1"
          />
        )}
        onScroll={onScroll}
        columnWrapperStyle={{ gap: GAP }}
        contentContainerStyle={{
          gap: GAP,
          paddingTop: 8,
          ...sides,
          paddingBottom: insets.bottom + 16,
        }}
      />
    </View>
  );
}
