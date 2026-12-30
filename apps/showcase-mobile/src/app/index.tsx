import { useRouter } from "expo-router";
import { type ComponentType, useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ListGroup, ListItem } from "@ui/mobile-soft/list";
import { SectionHeader } from "@ui/mobile-soft/section-header";
import { SegmentedControl } from "@ui/mobile-soft/segmented-control";
import { TopBar } from "@ui/mobile-soft/top-bar";
import { useScrolled } from "@ui/mobile-soft/use-scrolled";
import { useSides } from "@ui/mobile-soft/use-sides";
import { categoriesOf, componentsIn, type Style, STYLES } from "../gallery";
import { SCREENS } from "../layouts/catalog";
import { LAYOUTS } from "../layouts/names";
import { SampleEntry } from "../sample-app/entry";
import { PaletteIcon } from "../sample-icons";

const ENTRIES = [
  { value: "components", label: "组件" },
  { value: "layouts", label: "页面" },
  { value: "app", label: "应用" },
] as const;
type Entry = (typeof ENTRIES)[number]["value"];

/** 目录：组件逐个看各种样子，页面看它们拼在一起，应用把页面连起来走一遍 */
export default function IndexScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const sides = useSides(16);
  const [entry, setEntry] = useState<Entry>("components");
  const { scrolled, onScroll, reset } = useScrolled();
  const Content = CONTENT[entry];
  return (
    <View className="flex-1 bg-soft-bg-page">
      <TopBar
        variant="root"
        title="组件展示"
        scrolled={scrolled}
        actions={[{ icon: PaletteIcon, label: "外观", onPress: () => router.push("/appearance") }]}
      >
        <SegmentedControl
          items={ENTRIES}
          value={entry}
          onValueChange={(next) => {
            setEntry(next);
            reset();
          }}
          className="mx-4 mb-3 mt-1"
        />
      </TopBar>
      <ScrollView
        // 换入口时重新挂载，回到顶部
        key={entry}
        onScroll={onScroll}
        contentContainerStyle={{
          gap: 24,
          ...sides,
          paddingTop: 8,
          paddingBottom: insets.bottom + 24,
        }}
      >
        <Content />
      </ScrollView>
    </View>
  );
}

function Components() {
  const router = useRouter();
  const [style, setStyle] = useState<Style>("soft");
  // 第一套的地址不带参数
  const query = style === "soft" ? "" : `?style=${style}`;
  return (
    <>
      <SegmentedControl items={STYLES} value={style} onValueChange={setStyle} />
      {categoriesOf(style).map((category) => (
        <View key={category} className="gap-3">
          <SectionHeader
            title={category}
            action={{
              label: "排在一页看",
              onPress: () => router.push(`/category/${category}${query}`),
            }}
          />
          <ListGroup>
            {componentsIn(category, style).map(({ name, title }) => (
              <ListItem
                key={name}
                title={title}
                onPress={() => router.push(`/component/${name}${query}`)}
                testID={name}
              />
            ))}
          </ListGroup>
        </View>
      ))}
    </>
  );
}

function Layouts() {
  const router = useRouter();
  return Object.entries(LAYOUTS).map(([layout, states]) => (
    <ListGroup key={layout} title={layout}>
      {states.map((state) => {
        const name = `${layout}_${state}`;
        const ready = name in SCREENS;
        return (
          <ListItem
            key={state}
            title={state}
            value={ready ? undefined : "待做"}
            disabled={!ready}
            onPress={ready ? () => router.push(`/layout/${name}`) : undefined}
          />
        );
      })}
    </ListGroup>
  ));
}

const CONTENT: Record<Entry, ComponentType> = {
  components: Components,
  layouts: Layouts,
  app: SampleEntry,
};
