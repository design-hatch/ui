import { Check, Clock } from "lucide-react";
import { contentSelected } from "@/components/ui/lib";
import { Tag, type TagTone } from "@/components/ui/tag";
import { Row } from "../../row";

const TAG_TONES: [TagTone, string][] = [
  ["neutral", "草稿"],
  ["brand", "设计"],
  ["success", "已完成"],
  ["warning", "快到期"],
  ["error", "已过期"],
  ["info", "进行中"],
];

export function TagDemo() {
  return (
    <>
      <Row label="浅底">
        {TAG_TONES.map(([tone, label]) => (
          <Tag key={tone} tone={tone}>
            {label}
          </Tag>
        ))}
      </Row>
      <Row label="描边">
        {TAG_TONES.map(([tone, label]) => (
          <Tag key={tone} tone={tone} variant="outline">
            {label}
          </Tag>
        ))}
      </Row>
      <Row label="带图标">
        <Tag tone="success" icon={Check}>
          已完成
        </Tag>
        <Tag tone="info" variant="outline" icon={Clock}>
          进行中
        </Tag>
      </Row>
      <Row label="放不下时">
        <div className="flex w-32">
          <Tag tone="warning" icon={Clock}>
            等待设计和开发一起确认
          </Tag>
        </div>
      </Row>
      <Row label="选中的行里">
        <div data-picked className={`flex items-center gap-2 rounded-ui-md p-2 ${contentSelected}`}>
          {TAG_TONES.map(([tone, label]) => (
            <Tag key={tone} tone={tone}>
              {label}
            </Tag>
          ))}
          <Tag tone="brand" variant="outline">
            设计
          </Tag>
        </div>
      </Row>
    </>
  );
}
