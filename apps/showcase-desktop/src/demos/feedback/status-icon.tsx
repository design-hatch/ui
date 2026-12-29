import { StatusIcon, type StatusTone } from "@/components/ui/status-icon";
import { Row } from "../../row";

const STATUS_ICON_SIZES = [16, 20, 24, 28, 56] as const;
const STATUS_ICON_TONES: [StatusTone, string][] = [
  ["success", "成功"],
  ["error", "失败"],
  ["warning", "警告"],
  ["info", "信息"],
];

export function StatusIconDemo() {
  return (
    <>
      {STATUS_ICON_TONES.map(([tone, label]) => (
        <Row key={tone} label={label}>
          {STATUS_ICON_SIZES.map((size) => (
            <StatusIcon key={size} tone={tone} size={size} />
          ))}
        </Row>
      ))}
    </>
  );
}
