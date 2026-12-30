import { type ReactNode, useState } from "react";
import { View } from "react-native";
import { MapMarker } from "@ui/mobile-soft/map-marker";
import { Text } from "@ui/mobile-soft/text";
import { BuildingIcon, HouseIcon, StarIcon } from "../../../sample-icons";
import { Section } from "../../../section";

const PLACES = [
  { id: "library", label: "滨江图书馆", icon: BuildingIcon },
  { id: "home", label: "社区中心", icon: HouseIcon },
  { id: "park", label: "滨江公园", icon: StarIcon },
];

function Cell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View className="flex-1 gap-2">
      <Text className="text-soft-xs text-soft-text-secondary">{label}</Text>
      <View className="h-28 items-center justify-center rounded-soft-xl bg-soft-bg-sunken">
        {children}
      </View>
    </View>
  );
}

export function MapMarkerDemo() {
  const [selected, setSelected] = useState<string | null>("home");
  const [count, setCount] = useState(12);
  return (
    <Section title="地图标记">
      <Text className="text-soft-xs text-soft-text-secondary">点一个选中，再点一次取消</Text>
      <View className="h-28 flex-row items-center justify-around rounded-soft-xl bg-soft-bg-sunken">
        {PLACES.map(({ id, label, icon }) => (
          <MapMarker
            key={id}
            icon={icon}
            label={label}
            selected={selected === id}
            onPress={() => setSelected(selected === id ? null : id)}
            testID={`marker-${id}`}
          />
        ))}
      </View>
      <View className="flex-row gap-3">
        <Cell label="合并，点了数字变大">
          <MapMarker type="cluster" count={count} onPress={() => setCount((count * 10) % 9999)} />
        </Cell>
        <Cell label="我的位置">
          <MapMarker type="me" />
        </Cell>
      </View>
    </Section>
  );
}
