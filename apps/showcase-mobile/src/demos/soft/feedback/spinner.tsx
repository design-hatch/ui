import { View } from "react-native";
import { useColor } from "@ui/mobile-soft/lib";
import { Spinner } from "@ui/mobile-soft/spinner";
import { Section } from "../../../section";
import { SizeHeader, SizeRow } from "../../../size-row";

const SIZES = [16, 20, 24, 40] as const;

export function SpinnerDemo() {
  const brand = useColor("border-selected");
  const neutral = useColor("text-secondary");
  const inverse = useColor("brand-on-solid");
  return (
    <Section title="加载图标">
      <SizeHeader sizes={SIZES} />
      <SizeRow label="品牌" sizes={SIZES}>
        {SIZES.map((size) => (
          <Spinner key={size} size={size} color={brand} />
        ))}
      </SizeRow>
      <SizeRow label="中性" sizes={SIZES}>
        {SIZES.map((size) => (
          <Spinner key={size} size={size} color={neutral} />
        ))}
      </SizeRow>
      {/* 反色只用在品牌色底上 */}
      <SizeRow label="反色" sizes={SIZES}>
        {SIZES.map((size) => (
          <View key={size} className="rounded-soft-md bg-soft-brand-solid p-2">
            <Spinner size={size} color={inverse} onSolid />
          </View>
        ))}
      </SizeRow>
    </Section>
  );
}
