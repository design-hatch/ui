import { FlatList, type ImageSourcePropType, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Card } from "@ui/mobile-soft/card";
import { PlusIcon } from "@ui/mobile-soft/icons";
import { TopBar } from "@ui/mobile-soft/top-bar";
import { useScrolled } from "@ui/mobile-soft/use-scrolled";
import { useSides } from "@ui/mobile-soft/use-sides";

export type Album = { image: ImageSourcePropType; title: string; count: number };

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
    <View className="flex-1 bg-soft-bg-page">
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
