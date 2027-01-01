import { useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PhotoCard } from "../components/photo-card";
import { TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";
import { useScrolled } from "@ui/base-native/scrolled";
import { useSides } from "@ui/mobile-soft/use-sides";
import type { Activity } from "./activities";
import { LoadFailed } from "./load-failed";
import { OfflineBanner } from "./offline-banner";

/** 设计稿“状态”：断网、断网 · 有内容。连上以后两种都变成普通的列表 */
export function NearbyPage({
  activities,
  cached,
  onBack,
  onRetry,
  onOpen,
}: {
  activities: readonly Activity[];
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
  const retry = async () => {
    const connected = await onRetry();
    if (connected) setOnline(true);
    return connected;
  };
  return (
    <View className="flex-1 bg-soft-bg-page">
      <TopBar title="附近活动" scrolled={scrolled} leading={<TopBarBack onPress={onBack} />} />
      {cached || online ? (
        <ScrollView
          onScroll={onScroll}
          contentContainerStyle={{
            ...sides,
            paddingTop: 8,
            paddingBottom: insets.bottom + 8,
          }}
        >
          <OfflineBanner visible={!online} onRetry={retry} className="mb-4" />
          <View className="gap-3">
            {activities.map((activity) => (
              <PhotoCard key={activity.title} {...activity} onPress={onOpen} />
            ))}
          </View>
        </ScrollView>
      ) : (
        <LoadFailed offline onRetry={retry} />
      )}
    </View>
  );
}
