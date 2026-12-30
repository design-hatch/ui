import { useState } from "react";
import { View } from "react-native";
import { Chip } from "@ui/mobile-soft/chip";
import { SettingsIcon } from "../../../sample-icons";
import { Section } from "../../../section";

const OPTIONS = ["筛选项", "可多选", "再选一个"];
const REMOVABLE = ["可移除", "也可移除"];

/** 点击切换选中，可以同时选多个 */
function Options({ sunken }: { sunken?: boolean }) {
  const [chosen, setChosen] = useState([OPTIONS[0]]);
  return (
    <View className="flex-row flex-wrap gap-2">
      {OPTIONS.map((option) => (
        <Chip
          key={option}
          label={option}
          sunken={sunken}
          selected={chosen.includes(option)}
          onPress={() =>
            setChosen(
              chosen.includes(option)
                ? chosen.filter((other) => other !== option)
                : [...chosen, option],
            )
          }
        />
      ))}
      <Chip label="禁用" sunken={sunken} disabled />
    </View>
  );
}

export function ChipDemo() {
  const [expanded, setExpanded] = useState(false);
  const [filtered, setFiltered] = useState(true);
  const [removable, setRemovable] = useState(REMOVABLE);
  return (
    <Section title="筛选标签">
      <Options />
      <View className="flex-row flex-wrap gap-2">
        <Chip
          icon={SettingsIcon}
          label={filtered ? "筛选 · 2" : "筛选"}
          selected={filtered}
          onPress={() => setFiltered(!filtered)}
        />
        <Chip label="带下拉" expanded={expanded} onPress={() => setExpanded(!expanded)} />
        <Chip label="展开中" expanded onPress={() => {}} />
        <Chip label="已选好" selected expanded={false} onPress={() => {}} />
      </View>
      <View className="flex-row flex-wrap gap-2">
        {removable.map((label) => (
          <Chip
            key={label}
            label={label}
            removable
            onPress={() => setRemovable(removable.filter((other) => other !== label))}
          />
        ))}
      </View>
      {/* 白色面板里 */}
      <View className="gap-3 rounded-soft-2xl bg-soft-bg-surface p-4 shadow-soft-sm">
        <Options sunken />
        {/* 放不下时末尾是省略号 */}
        <View className="w-40">
          <Chip sunken label="一段很长的文字，用来检查放不下时末尾是不是省略号" />
        </View>
      </View>
    </Section>
  );
}
