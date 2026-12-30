import { useEffect, useState } from "react";
import { View } from "react-native";
import { Button } from "@ui/mobile-soft/button";
import { PlaceCard } from "@ui/mobile-soft/place-card";
import { Text } from "@ui/mobile-soft/text";
import { Section } from "../../../section";

const nothing = () => {};
const SPOTS = [
  { title: "滨江公园东门", description: "滨江路 26 号附近" },
  { title: "社区活动中心", description: "江湾路 8 号附近" },
];

export function PlaceCardDemo() {
  const [spot, setSpot] = useState(0);
  const [locating, setLocating] = useState(false);
  useEffect(() => {
    if (!locating) return;
    const timer = setTimeout(() => {
      setLocating(false);
      setSpot((index) => (index + 1) % SPOTS.length);
    }, 1500);
    return () => clearTimeout(timer);
  }, [locating]);
  return (
    <Section title="地点卡片">
      <Text className="text-soft-xs text-soft-text-secondary">查看地点</Text>
      <PlaceCard
        title="滨江图书馆"
        description="滨江路 18 号"
        distance="步行 6 分钟，450 米"
        secondary={{ label: "打电话", onPress: nothing }}
        primary={{ label: "去这里", onPress: nothing }}
        testID="place-card"
      />
      <View className="flex-row items-center gap-3">
        <Text className="flex-1 text-soft-xs text-soft-text-secondary">
          选位置，换一处时先取地址
        </Text>
        <Button
          variant="elevated"
          size="sm"
          label="换一处"
          disabled={locating}
          onPress={() => setLocating(true)}
        />
      </View>
      <PlaceCard
        {...SPOTS[spot]}
        locating={locating}
        primary={{ label: "使用这个位置", onPress: nothing }}
      />
      <Text className="text-soft-xs text-soft-text-secondary">正在获取地址；名称和地址很长</Text>
      <PlaceCard locating primary={{ label: "使用这个位置" }} />
      <PlaceCard
        title="滨江区江湾街道社区文化活动中心一层多功能厅东侧入口"
        description="江湾路 188 弄 26 号，近滨江路和江湾路的路口，从北边的小门进"
        primary={{ label: "使用这个位置", onPress: nothing }}
      />
    </Section>
  );
}
