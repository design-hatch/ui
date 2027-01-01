import { useRouter } from "expo-router";
import { ScrollView, View } from "react-native";
import { IconButton } from "@ui/mobile-soft/icon-button";
import { TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";
import { useScrolled } from "@ui/base-native/scrolled";
import { useSides } from "@ui/mobile-soft/use-sides";
import { Gallery } from "./gallery";
import { MoonIcon, SunIcon } from "./sample-icons";
import { setThemeChoice, useDark } from "./theme";

/** 组件示例的页面：一整类，或者单独一个。明暗在这里直接换，边换边看 */
export function DemoPage({ title, names }: { title: string; names: readonly string[] }) {
  const router = useRouter();
  const dark = useDark();
  const { scrolled, onScroll } = useScrolled();
  return (
    <View className="flex-1 bg-soft-bg-page">
      <TopBar
        title={title}
        leading={<TopBarBack onPress={router.back} />}
        scrolled={scrolled}
        trailing={
          <IconButton
            icon={dark ? SunIcon : MoonIcon}
            label={dark ? "换成浅色" : "换成深色"}
            onPress={() => setThemeChoice(dark ? "light" : "dark")}
          />
        }
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        onScroll={onScroll}
        contentContainerStyle={{ ...useSides(), paddingBottom: 48 }}
      >
        <Gallery names={names} />
      </ScrollView>
    </View>
  );
}
