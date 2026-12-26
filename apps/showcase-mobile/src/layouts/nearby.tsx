import { useState } from "react";
import { type ImageSourcePropType, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Banner } from "@/components/ui/banner";
import { PageState } from "@/components/ui/page-state";
import { PhotoCard } from "@/components/ui/photo-card";
import { toast } from "@/components/ui/toast";
import { TopBar } from "@/components/ui/top-bar";
import { useScrolled } from "@/components/ui/use-scrolled";
import { useSides } from "@/components/ui/use-sides";
import { StateArea } from "./state-area";
import { RETRY, useRetry } from "./use-retry";

const ACTIVITIES: readonly {
  image: ImageSourcePropType;
  title: string;
  description: string;
  tag: string;
  meta: string;
}[] = [
  {
    image: require("../../assets/photos/winter-market.jpg"),
    title: "江边的冬日市集",
    description: "滨江公园南门，步行 6 分钟",
    tag: "免费",
    meta: "12月26日 09:00",
  },
  {
    image: require("../../assets/photos/pottery-wheel.jpg"),
    title: "亲子陶艺体验",
    description: "社区活动中心，步行 9 分钟",
    tag: "名额少",
    meta: "12月26日 14:00",
  },
  {
    image: require("../../assets/photos/evening-run.jpg"),
    title: "城市夜跑 5 公里",
    description: "体育馆西门，步行 12 分钟",
    tag: "免费",
    meta: "12月26日 19:30",
  },
  {
    image: require("../../assets/photos/old-town.jpg"),
    title: "老城区散步",
    description: "老街路口集合，步行 15 分钟",
    tag: "免费",
    meta: "12月27日 15:00",
  },
];

/** 设计稿“状态”：断网、断网 · 有内容。连上以后两种都变成普通的列表 */
export function NearbyPage({
  cached,
  onBack,
  onRetry,
  onOpen,
}: {
  /** 断网前已经加载过：内容照样能看，只在上面放一条横幅 */
  cached: boolean;
  onBack: () => void;
  /** 重新加载。网络恢复时项目自己也要调用一次，不等人点；返回 false 是还没连上 */
  onRetry: () => Promise<boolean>;
  onOpen: () => void;
}) {
  const insets = useSafeAreaInsets();
  const sides = useSides(16);
  const { scrolled, onScroll } = useScrolled();
  const [online, setOnline] = useState(false);
  const { status, retry } = useRetry(async () => {
    const connected = await onRetry();
    if (connected) setOnline(true);
    return connected;
  });
  // 横幅上没有地方写进度，用轻提示说明
  const refresh = async () => {
    if (status === "loading") return;
    const task = toast.loading("正在重新加载…");
    if (await retry()) task.success("已经是最新的内容");
    else task.error("还没有连上网络");
  };
  return (
    <View className="flex-1 bg-ui-bg-page">
      <TopBar title="附近活动" scrolled={scrolled} onBack={onBack} />
      {cached || online ? (
        <ScrollView
          onScroll={onScroll}
          contentContainerStyle={{
            ...sides,
            paddingTop: 8,
            paddingBottom: insets.bottom + 8,
          }}
        >
          <Banner
            tone="warning"
            title="网络连接已断开"
            message="显示的是上次加载的内容。"
            action={{ label: "重试", onPress: refresh }}
            visible={!online}
            className="mb-4"
          />
          <View className="gap-3">
            {ACTIVITIES.map((activity) => (
              <PhotoCard key={activity.title} {...activity} onPress={onOpen} />
            ))}
          </View>
        </ScrollView>
      ) : (
        <StateArea>
          <PageState
            type="offline"
            title="网络已断开"
            message="检查一下网络，恢复后会自动加载。"
            primary={{ label: RETRY[status], status, onPress: retry }}
          />
        </StateArea>
      )}
    </View>
  );
}
