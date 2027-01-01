import { Bot } from "lucide-react";
import { Avatar } from "@ui/admin/avatar";
import { Badge } from "@ui/admin/badge";
import { Row } from "../../row";

const SIZES = ["sm", "md", "lg", "xl"] as const;

export function AvatarDemo() {
  return (
    <>
      <Row label="文字">
        {SIZES.map((size) => (
          <Avatar key={size} name="张三" size={size} labelled />
        ))}
      </Row>
      <Row label="图标">
        {SIZES.map((size) => (
          <Avatar key={size} name="自动任务" icon={Bot} size={size} labelled />
        ))}
      </Row>
      <Row label="图片没加载到">
        <Avatar name="李四" src="/missing.png" labelled />
      </Row>
      <Row label="带角标">
        <Avatar name="张三" size="lg" labelled badge={<Badge value={8} />} />
        <Avatar name="李四" labelled badge={<Badge type="dot" />} badgePosition="bottom" />
      </Row>
    </>
  );
}
