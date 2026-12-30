import { View } from "react-native";
import { CheckIcon } from "@ui/mobile-soft/icons";
import { Tag, type TagTone, type TagVariant } from "@ui/mobile-soft/tag";
import { Section } from "../../../section";

const VARIANTS: TagVariant[] = ["subtle", "outline"];
const TONES: [TagTone, string][] = [
  ["neutral", "中性标签"],
  ["brand", "品牌标签"],
  ["success", "成功标签"],
  ["warning", "警告标签"],
  ["error", "错误标签"],
  ["info", "信息标签"],
];

export function TagDemo() {
  return (
    <Section title="标签">
      {/* 标签一般用在白卡片上的列表项和卡片里 */}
      <View className="gap-3 rounded-soft-2xl bg-soft-bg-surface p-4 shadow-soft-sm">
        {VARIANTS.map((variant) => (
          <View key={variant} className="flex-row flex-wrap gap-2">
            {TONES.map(([tone, label]) => (
              <Tag key={tone} variant={variant} tone={tone} label={label} />
            ))}
          </View>
        ))}
        <View className="flex-row flex-wrap gap-2">
          <Tag tone="success" icon={CheckIcon} label="带图标" />
          <Tag variant="outline" tone="brand" icon={CheckIcon} label="带图标" />
        </View>
        {/* 放不下时末尾是省略号 */}
        <View className="w-40">
          <Tag tone="info" label="一段很长的标签，用来检查放不下时末尾是不是省略号" />
        </View>
      </View>
    </Section>
  );
}
