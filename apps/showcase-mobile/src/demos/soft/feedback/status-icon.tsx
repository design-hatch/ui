import { StatusIcon, type StatusTone } from "@ui/mobile-soft/status-icon";
import { Section } from "../../../section";
import { SizeHeader, SizeRow } from "../../../size-row";

const TONES: [StatusTone, string][] = [
  ["success", "成功"],
  ["error", "失败"],
  ["warning", "警告"],
  ["info", "信息"],
];
const SIZES = [16, 20, 24, 28, 56] as const;

export function StatusIconDemo() {
  return (
    <Section title="状态图标">
      <SizeHeader sizes={SIZES} />
      {TONES.map(([tone, label]) => (
        <SizeRow key={tone} label={label} sizes={SIZES}>
          {SIZES.map((size) => (
            <StatusIcon key={size} tone={tone} size={size} />
          ))}
        </SizeRow>
      ))}
    </Section>
  );
}
