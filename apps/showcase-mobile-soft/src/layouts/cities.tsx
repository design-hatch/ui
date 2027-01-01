import { type ComponentRef, useMemo, useRef, useState } from "react";
import { type SectionList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FlatList, type FlatListSection } from "@ui/mobile-soft/flat-list";
import { IndexBar } from "@ui/mobile-soft/index-bar";
import { ListItem } from "@ui/mobile-soft/list";
import { PageState } from "@ui/mobile-soft/page-state";
import { SearchField } from "@ui/mobile-soft/search-field";
import { TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";
import { useScrolled } from "@ui/base-native/scrolled";
import { useSides } from "@ui/mobile-soft/use-sides";
import { SearchXIcon } from "../sample-icons";

export type City = { name: string; pinyin: string };

type List = ComponentRef<typeof SectionList<City, FlatListSection<City>>>;

/** 单行的列表项都是 56 高，跳到很远的一组要靠它 */
const ROW = 56;

function groupByLetter(cities: readonly City[]) {
  const groups = new Map<string, City[]>();
  for (const city of cities) {
    const letter = city.pinyin.charAt(0).toUpperCase();
    const group = groups.get(letter);
    if (group) group.push(city);
    else groups.set(letter, [city]);
  }
  return [...groups].map(([title, data]) => ({ title, data }));
}

export type CitiesPageProps = {
  /** 按拼音排好 */
  cities: readonly City[];
  /** 打开时停在这个字母，并且像正按着索引条一样把它放大 */
  startLetter?: string;
  onBack?: () => void;
  onSelect: (city: City) => void;
};

/** 设计稿“列表 · 字母索引”：按拼音分组的长列表，右边按住索引条跳到某一组 */
export function CitiesPage({ cities, startLetter, onBack, onSelect }: CitiesPageProps) {
  const insets = useSafeAreaInsets();
  const sides = useSides();
  const all = useScrolled();
  const found = useScrolled();
  const list = useRef<List>(null);
  const groups = useMemo(() => groupByLetter(cities), [cities]);
  const letters = groups.map(({ title }) => title);
  const [current, setCurrent] = useState(startLetter ?? letters[0]);
  // 一开始放大的字母，一滚动列表就收起来
  const [held, setHeld] = useState(startLetter !== undefined);

  const [keyword, setKeyword] = useState("");
  const query = keyword.trim().toLowerCase();
  const searching = query !== "";
  const results = cities.filter(
    ({ name, pinyin }) => name.includes(query) || pinyin.includes(query),
  );

  const startAt = startLetter === undefined ? 0 : letters.indexOf(startLetter);
  const row = (city: City) => (
    <ListItem title={city.name} trailing={null} onPress={() => onSelect(city)} />
  );
  return (
    <View className="flex-1 bg-soft-bg-surface">
      <TopBar
        surface="surface"
        title="选择城市"
        scrolled={searching ? found.scrolled : all.scrolled}
        leading={onBack && <TopBarBack onPress={onBack} />}
        footer={
          <SearchField
            sunken
            value={keyword}
            onChangeText={setKeyword}
            placeholder="搜索城市或拼音"
            className="mx-4 mb-2 mt-1"
          />
        }
      />
      <View className="flex-1">
        <View
          className="flex-1"
          // 搜索结果盖在上面，读屏跳过下面这张
          accessibilityElementsHidden={searching}
          importantForAccessibility={searching ? "no-hide-descendants" : "auto"}
        >
          <FlatList
            ref={list}
            sections={groups}
            keyExtractor={({ name }) => name}
            itemHeight={ROW}
            stickyTitles
            // 前面每一组都有标题、几个城市和一个空的结尾
            initialScrollIndex={groups
              .slice(0, startAt)
              .reduce((count, { data }) => count + data.length + 2, 0)}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            onScroll={all.onScroll}
            onScrollBeginDrag={() => setHeld(false)}
            viewabilityConfig={{ itemVisiblePercentThreshold: 1 }}
            onViewableItemsChanged={({ viewableItems: [first] }) => {
              if (first?.section.title) setCurrent(first.section.title);
            }}
            contentContainerStyle={{ paddingRight: 32, paddingBottom: insets.bottom }}
            renderItem={({ item }) => row(item)}
          />
          {/* 索引条在安全区以上居中 */}
          <View
            pointerEvents="box-none"
            // 靠着内容的右边，不靠屏幕的右边
            style={{ right: sides.paddingRight, bottom: insets.bottom }}
            className="absolute left-0 top-0"
          >
            <IndexBar
              key={String(held)}
              defaultDragging={held}
              letters={letters}
              value={current}
              onValueChange={(letter) => {
                setCurrent(letter);
                list.current?.scrollToLocation({
                  sectionIndex: letters.indexOf(letter),
                  itemIndex: 0,
                  animated: false,
                });
              }}
            />
          </View>
        </View>
        {searching && (
          <View className="absolute inset-0">
            <FlatList
              data={results}
              keyExtractor={({ name }) => name}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              onScroll={found.onScroll}
              ListEmptyComponent={
                <PageState
                  type="empty"
                  icon={SearchXIcon}
                  title="没有找到这个城市"
                  message="检查一下有没有写错，也可以用拼音搜索。"
                />
              }
              contentContainerStyle={{ paddingBottom: insets.bottom }}
              renderItem={({ item }) => row(item)}
            />
          </View>
        )}
      </View>
    </View>
  );
}
