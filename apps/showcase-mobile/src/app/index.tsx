import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ListGroup, ListItem } from "@/components/ui/list";
import { SectionHeader } from "@/components/ui/section-header";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TopBar } from "@/components/ui/top-bar";
import { useScrolled } from "@/components/ui/use-scrolled";
import { useSides } from "@/components/ui/use-sides";
import { CATEGORIES, componentsIn } from "../gallery";
import { SCREENS } from "../layouts/catalog";
import { LAYOUTS } from "../layouts/names";
import { HouseIcon, PaletteIcon } from "../sample-icons";

const ENTRIES = [
  { value: "components", label: "组件" },
  { value: "layouts", label: "页面" },
] as const;
type Entry = (typeof ENTRIES)[number]["value"];

/** 目录：组件逐个看各种样子，页面看它们拼在一起 */
export default function IndexScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const sides = useSides(16);
  const [entry, setEntry] = useState<Entry>("components");
  const { scrolled, onScroll, reset } = useScrolled();
  return (
    <View className="flex-1 bg-ui-bg-page">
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
        {entry === "components" ? <Components /> : <Layouts />}
      </ScrollView>
    </View>
  );
}

function Components() {
  const router = useRouter();
  return CATEGORIES.map((category) => (
    <View key={category} className="gap-3">
      <SectionHeader
        title={category}
        action={{ label: "排在一页看", onPress: () => router.push(`/category/${category}`) }}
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
  return (
    <>
      <ListGroup footer="有的页面没有返回按钮，从屏幕左边缘往右滑，或者用系统的返回键，就能回到这里。">
        <ListItem
          icon={HouseIcon}
          title="从首页走一遍"
          description="首页、活动详情、报名，消息和对话"
          onPress={() => router.push("/sample")}
        />
      </ListGroup>
      {Object.entries(LAYOUTS).map(([layout, states]) => (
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
      ))}
    </>
  );
}
