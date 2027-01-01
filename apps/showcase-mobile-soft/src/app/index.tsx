import { useRouter } from "expo-router";
import { type ComponentType, useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { IconButton } from "@ui/mobile-soft/icon-button";
import { ListGroup, ListItem } from "@ui/mobile-soft/list";
import { SectionHeader } from "@ui/mobile-soft/section-header";
import { SegmentedControl } from "@ui/mobile-soft/segmented-control";
import { Text } from "@ui/mobile-soft/text";
import { TopBar } from "@ui/mobile-soft/top-bar";
import { useScrolled } from "@ui/base-native/scrolled";
import { useSides } from "@ui/mobile-soft/use-sides";
import { ChevronRightIcon } from "@ui/mobile-soft/icons";
import { TextButton } from "@ui/mobile-soft/text-button";
import { MATRIX_GROUP } from "../combos/matrices";
import { CATEGORIES, componentsIn, PRODUCT_GROUPS } from "../gallery";
import { SCREENS } from "../layouts/catalog";
import { LAYOUTS } from "../layouts/names";
import { SampleEntry } from "../sample-app/entry";
import { PaletteIcon } from "../sample-icons";

const ENTRIES = [
  { value: "components", label: "组件" },
  { value: "combos", label: "组合" },
  { value: "layouts", label: "页面" },
  { value: "app", label: "应用" },
] as const;
type Entry = (typeof ENTRIES)[number]["value"];

/** 目录：组件逐个看各种样子，组合看用它们拼出来的成品，页面看它们拼成整屏，应用把页面连起来走一遍 */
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
        size="lg"
        title="组件展示"
        scrolled={scrolled}
        trailing={<IconButton icon={PaletteIcon} onPress={() => router.push("/appearance")} />}
        footer={
          <SegmentedControl
            items={ENTRIES}
            value={entry}
            onValueChange={(next) => {
              setEntry(next);
              reset();
            }}
            className="mx-4 mb-3 mt-1"
          />
        }
      />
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
  return <Groups names={CATEGORIES} />;
}

/** 两块：矩阵看组件放在一起对不对；成品是用组件库的控件和容器拼的，不在组件库里 */
function Combos() {
  return (
    <>
      <Text className="text-soft-sm text-soft-text-secondary">
        矩阵把同一个容器里放的东西、底色和状态一样样换过去，看放在一起对不对。
      </Text>
      <Groups names={[MATRIX_GROUP]} />
      <Text className="text-soft-sm text-soft-text-secondary">
        下面这些不在组件库里，是用组件库的控件和容器拼的，源码在展示应用的
        src/components/，项目照着拼自己的。
      </Text>
      <Groups names={PRODUCT_GROUPS} />
    </>
  );
}

/** 一组一张列表：点一条单独看，或者一整组排在一页看 */
function Groups({ names }: { names: readonly string[] }) {
  const router = useRouter();
  return names.map((category) => (
    <View key={category} className="gap-3">
      <SectionHeader
        title={category}
        trailing={
          <TextButton
            tone="secondary"
            weight="regular"
            trailingIcon={ChevronRightIcon}
            label="排在一页看"
            onPress={() => router.push(`/category/${category}`)}
          />
        }
      />
      <ListGroup>
        {componentsIn(category).map(({ name, title }) => (
          <ListItem
            key={name}
            title={title}
            onPress={() => router.push(`/component/${name}`)}
            testID={name}
          />
        ))}
      </ListGroup>
    </View>
  ));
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
  combos: Combos,
  layouts: Layouts,
  app: SampleEntry,
};
