import { Check } from "lucide-react";
import { useState } from "react";
import { Tag, type TagTone } from "@/components/ui/tag";
import { Row } from "../../row";

const TONES: [TagTone, string][] = [
  ["neutral", "中性"],
  ["brand", "品牌"],
  ["success", "成功"],
  ["warning", "警告"],
  ["error", "错误"],
  ["info", "进行中"],
];

export function TagDemo() {
  const [tags, setTags] = useState(["报表", "季度", "财务"]);
  return (
    <>
      {(["subtle", "outline"] as const).map((variant) => (
        <Row key={variant} label={variant === "subtle" ? "浅底" : "描边"}>
          {TONES.map(([tone, label]) => (
            <Tag key={tone} tone={tone} variant={variant}>
              {label}
            </Tag>
          ))}
          {TONES.map(([tone, label]) => (
            <Tag key={tone} tone={tone} variant={variant} size="sm">
              {label}
            </Tag>
          ))}
        </Row>
      ))}
      <Row label="图标、能移除">
        <Tag tone="success" icon={Check}>
          已核对
        </Tag>
        {tags.map((tag) => (
          <Tag key={tag} onRemove={() => setTags(tags.filter((item) => item !== tag))}>
            {tag}
          </Tag>
        ))}
      </Row>
    </>
  );
}
