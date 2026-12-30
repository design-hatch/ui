import { View } from "react-native";
import { Stat, StatGroup } from "@ui/mobile-soft/stat";
import { Text } from "@ui/mobile-soft/text";
import { Section } from "../../../section";

export function StatDemo() {
  return (
    <Section title="统计数值">
      <View className="flex-row">
        <Stat className="flex-1" label="指标名称" value="1,284" unit="次" />
        <Stat
          className="flex-1"
          label="指标名称"
          value="1,284"
          unit="次"
          trend="up"
          change="比上周多 12%"
        />
      </View>
      <View className="flex-row">
        <Stat
          className="flex-1"
          label="指标名称"
          value="1,284"
          unit="次"
          trend="down"
          change="比上周少 8%"
        />
        <Stat
          className="flex-1"
          label="指标名称"
          value="1,284"
          unit="次"
          trend="flat"
          change="和上周持平"
        />
      </View>
      <Text className="text-soft-xs text-soft-text-secondary">统计组</Text>
      <StatGroup>
        <Stat label="浏览" value="1,284" unit="次" trend="up" change="比上周多 12%" />
        <Stat label="收藏" value="96" unit="次" trend="down" change="比上周少 8%" />
      </StatGroup>
      <StatGroup>
        <Stat label="关注" value="128" />
        <Stat label="收藏" value="2,046" />
        <Stat label="足迹" value="36" />
      </StatGroup>
      <Text className="text-soft-xs text-soft-text-secondary">上升不是好事时，换颜色</Text>
      <StatGroup>
        <Stat label="出错" value="12" unit="次" trend="up" tone="error" change="比上周多 3 次" />
        <Stat
          label="等待"
          value="1.8"
          unit="秒"
          trend="down"
          tone="success"
          change="比上周少 0.4 秒"
        />
      </StatGroup>
    </Section>
  );
}
