import { StatusIcon, type StatusTone } from "@/components/ui/status-icon";
import { Row, White } from "../../row";

const TONES: [StatusTone, string][] = [
  ["success", "成功"],
  ["error", "失败"],
  ["warning", "警告"],
  ["info", "信息"],
];

export function StatusIconDemo() {
  return (
    <White>
      <div className="flex flex-col gap-4">
        {TONES.map(([tone, label]) => (
          <Row key={tone} label={label}>
            <StatusIcon tone={tone} size={16} />
            <StatusIcon tone={tone} />
            <StatusIcon tone={tone} size={24} />
            <StatusIcon tone={tone} size={28} />
            <StatusIcon tone={tone} size={56} />
          </Row>
        ))}
      </div>
    </White>
  );
}
