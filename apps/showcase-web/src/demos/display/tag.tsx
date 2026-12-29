import { Clock3 } from "lucide-react";
import { Tag, type TagTone } from "@/components/ui/tag";
import { Row, White } from "../../row";

const TONES: { tone: TagTone; text: string }[] = [
  { tone: "neutral", text: "草稿" },
  { tone: "brand", text: "新功能" },
  { tone: "success", text: "已完成" },
  { tone: "warning", text: "明天到期" },
  { tone: "error", text: "已停用" },
  { tone: "info", text: "进行中" },
];

export function TagDemo() {
  return (
    <White>
      <div className="flex flex-col gap-4">
        <Row label="浅底">
          {TONES.map(({ tone, text }) => (
            <Tag key={tone} tone={tone}>
              {text}
            </Tag>
          ))}
        </Row>
        <Row label="描边">
          {TONES.map(({ tone, text }) => (
            <Tag key={tone} tone={tone} variant="outline">
              {text}
            </Tag>
          ))}
        </Row>
        <Row label="带图标">
          <Tag icon={<Clock3 />}>阅读 5 分钟</Tag>
        </Row>
      </div>
    </White>
  );
}
