import { Bell, PanelRight, Star } from "lucide-react";
import { useState } from "react";
import { Badge } from "@ui/desktop/badge";
import { IconButton, type IconButtonVariant } from "@ui/desktop/icon-button";
import { Row } from "../../row";

const ICON_BUTTON_VARIANTS: [IconButtonVariant, string][] = [
  ["ghost", "无底"],
  ["subtle", "浅底"],
  ["primary", "主要"],
];

const IconButtonLooks = ({ label, variant }: { label: string; variant: IconButtonVariant }) => (
  <Row label={label}>
    <IconButton icon={Star} label="收藏" variant={variant} size="sm" />
    <IconButton icon={Star} label="收藏" variant={variant} />
    <IconButton icon={Star} label="收藏" variant={variant} size="lg" />
    <IconButton icon={Star} label="已收藏" variant={variant} selected />
    <IconButton icon={Star} label="收藏" variant={variant} disabled />
  </Row>
);

export function IconButtonDemo() {
  const [inspector, setInspector] = useState(true);
  return (
    <>
      <div className="flex flex-col gap-4 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-6 shadow-ui-sm">
        {ICON_BUTTON_VARIANTS.map(([variant, label]) => (
          <IconButtonLooks key={variant} label={label} variant={variant} />
        ))}
      </div>
      <IconButtonLooks label="窗口底色上" variant="subtle" />
      <Row label="有新内容">
        <IconButton icon={Bell} label="通知" size="sm" badge={<Badge />} />
        <IconButton icon={Bell} label="通知" badge={<Badge />} />
        <IconButton icon={Bell} label="通知" size="lg" badge={<Badge />} />
      </Row>
      <Row label="能切换">
        <IconButton
          icon={PanelRight}
          label="显示检查器"
          shortcut="mod+alt+i"
          selected={inspector}
          onClick={() => setInspector(!inspector)}
        />
      </Row>
    </>
  );
}
