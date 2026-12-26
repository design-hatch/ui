import { View } from "react-native";
import { TabBar } from "@/components/ui/tab-bar";
import { soon } from "../../soon";
import { HomePage, type HomePageProps } from "../home";
import type { Screens } from "../names";
import { TABS } from "../tabs";

export const FRAME: Screens<"框架"> = {
  框架_未滚动: () => <Home />,
  框架_已滚动到底: () => <Home startAtEnd />,
  框架_首次加载: () => <Home loading />,
};

function Home(props: Pick<HomePageProps, "loading" | "startAtEnd">) {
  return (
    <View className="flex-1">
      <HomePage
        {...props}
        onSearch={soon}
        onNotifications={soon}
        onOpenBanner={soon}
        onOpenPost={soon}
        onSeeAll={soon}
      />
      <TabBar
        items={TABS}
        value="index"
        onValueChange={soon}
        className="absolute inset-x-0 bottom-0"
      />
    </View>
  );
}
