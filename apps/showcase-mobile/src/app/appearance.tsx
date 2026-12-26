import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { ListGroup, ListItem } from "@/components/ui/list";
import { TopBar } from "@/components/ui/top-bar";
import { useScrolled } from "@/components/ui/use-scrolled";
import { useSides } from "@/components/ui/use-sides";
import { MoonIcon, SmartphoneIcon, SunIcon } from "../sample-icons";
import { setThemeChoice, type ThemeChoice, themeChoice } from "../theme";

const CHOICES = [
  { value: "unspecified", title: "跟随系统", icon: SmartphoneIcon },
  { value: "light", title: "浅色", icon: SunIcon },
  { value: "dark", title: "深色", icon: MoonIcon },
] as const satisfies readonly { value: ThemeChoice; title: string; icon: typeof SunIcon }[];

/** 照设计稿“设置_选一项”：点哪一项就立即生效 */
export default function AppearanceScreen() {
  const router = useRouter();
  const [choice, setChoice] = useState(themeChoice);
  const { scrolled, onScroll } = useScrolled();
  const sides = useSides(16);
  return (
    <View className="flex-1 bg-ui-bg-page">
      <TopBar title="外观" onBack={router.back} scrolled={scrolled} />
      <ScrollView
        onScroll={onScroll}
        contentContainerStyle={{ ...sides, paddingTop: 8, paddingBottom: 16 }}
      >
        <ListGroup
          title="深浅色"
          footer="跟随系统时，手机切换深色模式，应用也会跟着变。"
          divider="inset-icon"
        >
          {CHOICES.map(({ value, title, icon }) => (
            <ListItem
              key={value}
              icon={icon}
              title={title}
              selected={value === choice}
              trailing={value === choice ? undefined : null}
              onPress={() => {
                setChoice(value);
                setThemeChoice(value);
              }}
            />
          ))}
        </ListGroup>
      </ScrollView>
    </View>
  );
}
