import { useRouter } from "expo-router";
import { ScrollView, View } from "react-native";
import { TopBar } from "@ui/mobile-soft/top-bar";
import { useScrolled } from "@ui/mobile-soft/use-scrolled";
import { useSides } from "@ui/mobile-soft/use-sides";
import { Gallery, type Style } from "./gallery";
import { MoonIcon, SunIcon } from "./sample-icons";
import { setThemeChoice, useDark } from "./theme";

/** 组件示例的页面：一整类，或者单独一个。明暗在这里直接换，边换边看 */
export function DemoPage({
  title,
  names,
  style = "soft",
}: {
  title: string;
  names: readonly string[];
  /** 看哪一套，页面底色也跟着换。顶部栏是展示应用自己的，一直用第一套 */
  style?: Style;
}) {
  const router = useRouter();
  const dark = useDark();
  const { scrolled, onScroll } = useScrolled();
  return (
    <View className={style === "dense" ? "flex-1 bg-dense-bg-page" : "flex-1 bg-soft-bg-page"}>
      <TopBar
        title={title}
        onBack={router.back}
        scrolled={scrolled}
        actions={[
          {
            icon: dark ? SunIcon : MoonIcon,
            label: dark ? "换成浅色" : "换成深色",
            onPress: () => setThemeChoice(dark ? "light" : "dark"),
          },
        ]}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        onScroll={onScroll}
        contentContainerStyle={{ ...useSides(), paddingBottom: 48 }}
      >
        <Gallery names={names} style={style} />
      </ScrollView>
    </View>
  );
}
