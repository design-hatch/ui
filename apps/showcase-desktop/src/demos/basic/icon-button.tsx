import { Bell, PanelRight, Star } from "lucide-react";
import { useState } from "react";
import { IconButton, type IconButtonVariant } from "@/components/ui/icon-button";
import { Row } from "../../row";

const ICON_BUTTON_VARIANTS: [IconButtonVariant, string][] = [
  ["ghost", "无底"],
  ["subtle", "浅底"],
  ["elevated", "白底"],
  ["primary", "主要"],
];

export function IconButtonDemo() {
  const [inspector, setInspector] = useState(true);
  return (
    <>
      {ICON_BUTTON_VARIANTS.map(([variant, label]) => (
        <Row key={variant} label={label}>
          <IconButton icon={Star} label="收藏" variant={variant} size="sm" />
          <IconButton icon={Star} label="收藏" variant={variant} />
          <IconButton icon={Star} label="收藏" variant={variant} size="lg" />
          <IconButton icon={Star} label="已收藏" variant={variant} selected />
          <IconButton icon={Star} label="收藏" variant={variant} disabled />
        </Row>
      ))}
      <Row label="有新内容">
        <IconButton icon={Bell} label="通知" size="sm" dot />
        <IconButton icon={Bell} label="通知" dot />
        <IconButton icon={Bell} label="通知" size="lg" dot />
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
      <Row label="标题栏上的">
        <IconButton icon={PanelRight} label="失去焦点时变浅" dim />
      </Row>
    </>
  );
}
