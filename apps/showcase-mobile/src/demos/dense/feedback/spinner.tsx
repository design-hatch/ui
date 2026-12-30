import { View } from "react-native";
import { useColor } from "@ui/mobile-dense/lib";
import { Spinner } from "@ui/mobile-dense/spinner";
import { Section } from "../../../section";
import { SizeHeader, SizeRow } from "../../../size-row";

const SIZES = [16, 20] as const;

export function SpinnerDemo() {
  const neutral = useColor("text-secondary");
  const brand = useColor("border-selected");
  const danger = useColor("error-text");
  const inverse = useColor("brand-on-solid");
  const rows: [string, string][] = [
    ["中性", neutral],
    ["品牌", brand],
    ["危险", danger],
  ];
  return (
    <Section title="加载图标">
      <SizeHeader sizes={SIZES} />
      {rows.map(([label, color]) => (
        <SizeRow key={label} label={label} sizes={SIZES}>
          {SIZES.map((size) => (
            <Spinner key={size} size={size} color={color} />
          ))}
        </SizeRow>
      ))}
      {/* 反色只用在品牌色底上 */}
      <SizeRow label="反色" sizes={SIZES}>
        {SIZES.map((size) => (
          <View key={size} className="rounded-dense-control bg-dense-brand-solid p-2">
            <Spinner size={size} color={inverse} />
          </View>
        ))}
      </SizeRow>
    </Section>
  );
}
