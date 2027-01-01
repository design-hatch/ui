import { useRouter } from "expo-router";
import { ScrollView, View } from "react-native";
import { ListGroup, ListItem } from "@ui/mobile-soft/list";
import { TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";
import { useScrolled } from "@ui/base-native/scrolled";
import { useSides } from "@ui/mobile-soft/use-sides";
import { MoonIcon, SmartphoneIcon, SunIcon } from "../sample-icons";
import { setThemeChoice, type ThemeChoice, useThemeChoice } from "../theme";

const CHOICES = [
  { value: "unspecified", title: "跟随系统", icon: SmartphoneIcon },
  { value: "light", title: "浅色", icon: SunIcon },
  { value: "dark", title: "深色", icon: MoonIcon },
] as const satisfies readonly { value: ThemeChoice; title: string; icon: typeof SunIcon }[];

/** 照设计稿“设置_选一项”：点哪一项就立即生效 */
export default function AppearanceScreen() {
  const router = useRouter();
  const choice = useThemeChoice();
  const { scrolled, onScroll } = useScrolled();
  const sides = useSides(16);
  return (
    <View className="flex-1 bg-soft-bg-page">
      <TopBar title="外观" leading={<TopBarBack onPress={router.back} />} scrolled={scrolled} />
      <ScrollView
        onScroll={onScroll}
        contentContainerStyle={{ ...sides, paddingTop: 8, paddingBottom: 16 }}
      >
        <ListGroup
          title="深浅色"
          footer="跟随系统时，手机切换深色模式，应用也会跟着变。"
          divider={50}
        >
          {CHOICES.map(({ value, title, icon }) => (
            <ListItem
              key={value}
              icon={icon}
              title={title}
              selected={value === choice}
              trailing={value === choice ? undefined : null}
              onPress={() => setThemeChoice(value)}
            />
          ))}
        </ListGroup>
      </ScrollView>
    </View>
  );
}
