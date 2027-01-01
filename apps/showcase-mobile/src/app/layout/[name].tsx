import { useLocalSearchParams, useRouter } from "expo-router";
import { View } from "react-native";
import { PageState } from "@ui/mobile/page-state";
import { StateArea } from "@ui/mobile/state-area";
import { TopBar, TopBarBack } from "@ui/mobile/top-bar";
import { InboxIcon } from "@ui/mobile/icons";
import { SCREENS } from "../../layouts/catalog";
import type { ScreenName } from "../../layouts/names";

/** 设计稿里的一屏，直接停在那个状态，和画板逐项对照用 */
export default function LayoutScreen() {
  const router = useRouter();
  const { name } = useLocalSearchParams<{ name: ScreenName }>();
  const Screen = SCREENS[name];
  if (Screen) return <Screen onBack={router.back} />;
  return (
    <View className="flex-1 bg-ui-bg-page">
      <TopBar title={name} leading={<TopBarBack onPress={router.back} />} />
      <StateArea>
        <PageState icon={InboxIcon} title="这一屏还没做" />
      </StateArea>
    </View>
  );
}
