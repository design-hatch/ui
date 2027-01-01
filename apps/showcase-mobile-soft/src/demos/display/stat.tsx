import { View } from "react-native";
import { Stat, StatGroup } from "@ui/mobile-soft/stat";
import { Text } from "@ui/mobile-soft/text";
import { StatChange } from "../../components/stat-change";
import { Section } from "../../section";

export function StatDemo() {
  return (
    <Section title="统计数值">
      {/* 下面那一行对比是应用自己拼的，放进 footer */}
      <View className="flex-row">
        <Stat className="flex-1" label="指标名称" value="1,284" unit="次" />
        <Stat
          className="flex-1"
          label="指标名称"
          value="1,284"
          unit="次"
          footer={<StatChange trend="up" text="比上周多 12%" />}
        />
      </View>
      <View className="flex-row">
        <Stat
          className="flex-1"
          label="指标名称"
          value="1,284"
          unit="次"
          footer={<StatChange trend="down" text="比上周少 8%" />}
        />
        <Stat
          className="flex-1"
          label="指标名称"
          value="1,284"
          unit="次"
          footer={<StatChange trend="flat" text="和上周持平" />}
        />
      </View>
      <Text className="text-soft-xs text-soft-text-secondary">统计组</Text>
      <StatGroup>
        <Stat
          label="浏览"
          value="1,284"
          unit="次"
          footer={<StatChange trend="up" text="比上周多 12%" />}
        />
        <Stat
          label="收藏"
          value="96"
          unit="次"
          footer={<StatChange trend="down" text="比上周少 8%" />}
        />
      </StatGroup>
      <StatGroup>
        <Stat label="关注" value="128" />
        <Stat label="收藏" value="2,046" />
        <Stat label="足迹" value="36" />
      </StatGroup>
      <Text className="text-soft-xs text-soft-text-secondary">上升不是好事时，换颜色</Text>
      <StatGroup>
        <Stat
          label="出错"
          value="12"
          unit="次"
          footer={<StatChange trend="up" tone="error" text="比上周多 3 次" />}
        />
        <Stat
          label="等待"
          value="1.8"
          unit="秒"
          footer={<StatChange trend="down" tone="success" text="比上周少 0.4 秒" />}
        />
      </StatGroup>
    </Section>
  );
}
