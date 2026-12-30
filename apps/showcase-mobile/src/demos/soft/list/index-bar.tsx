import { type ComponentRef, useRef, useState } from "react";
import { type SectionList, View } from "react-native";
import { FlatList, type FlatListSection } from "@ui/mobile-soft/flat-list";
import { IndexBar } from "@ui/mobile-soft/index-bar";
import { ListItem } from "@ui/mobile-soft/list";
import { ScrollFrame } from "../../../scroll-frame";
import { Section } from "../../../section";

const LETTERS = [..."ABCDEFGHJKLMNPQRSTWXYZ#"];
const GROUPS = LETTERS.map((letter) => ({
  title: letter,
  data: [1, 2, 3].map((index) => `${letter} 名字 ${index}`),
}));

type List = ComponentRef<typeof SectionList<string, FlatListSection<string>>>;

export function IndexBarDemo() {
  const list = useRef<List>(null);
  const [current, setCurrent] = useState(LETTERS[0]);
  // 一开始放大的字母就在，开始滚动列表时收起来
  const [hint, setHint] = useState(true);
  return (
    <Section title="索引条">
      <ScrollFrame height={520}>
        <View className="flex-1">
          <FlatList
            ref={list}
            nestedScrollEnabled
            sections={GROUPS}
            keyExtractor={String}
            itemHeight={56}
            stickyTitles
            showsVerticalScrollIndicator={false}
            onScrollBeginDrag={() => setHint(false)}
            contentContainerStyle={{ paddingRight: 32 }}
            renderItem={({ item }) => <ListItem title={item} trailing={null} onPress={() => {}} />}
            viewabilityConfig={{ itemVisiblePercentThreshold: 1 }}
            onViewableItemsChanged={({ viewableItems: [first] }) => {
              if (first?.section.title) setCurrent(first.section.title);
            }}
          />
          <IndexBar
            key={String(hint)}
            defaultDragging={hint}
            letters={LETTERS}
            value={current}
            onValueChange={(letter) => {
              setCurrent(letter);
              list.current?.scrollToLocation({
                sectionIndex: LETTERS.indexOf(letter),
                itemIndex: 0,
                animated: false,
              });
            }}
          />
        </View>
      </ScrollFrame>
    </Section>
  );
}
