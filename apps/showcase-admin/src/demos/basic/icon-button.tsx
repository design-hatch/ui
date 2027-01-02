import { Bell, Pencil, Star } from "lucide-react";
import { useState } from "react";
import { Badge } from "@ui/admin/badge";
import { IconButton, type IconButtonVariant } from "@ui/admin/icon-button";
import { Row } from "../../row";

const VARIANTS: [IconButtonVariant, string][] = [
  ["ghost", "透明"],
  ["outline", "描边"],
  ["subtle", "浅底"],
  ["primary", "主要"],
  ["danger", "危险"],
];

export function IconButtonDemo() {
  const [starred, setStarred] = useState(true);
  return (
    <>
      {VARIANTS.map(([variant, label]) => (
        <Row key={variant} label={label}>
          <IconButton variant={variant} icon={Pencil} label="编辑" size="sm" />
          <IconButton variant={variant} icon={Pencil} label="编辑" />
          <IconButton variant={variant} icon={Pencil} label="编辑" size="lg" />
          <IconButton variant={variant} icon={Pencil} label="已选中" selected />
          <IconButton variant={variant} icon={Pencil} label="编辑" disabled />
        </Row>
      ))}
      <Row label="能切换">
        <IconButton
          variant="outline"
          icon={Star}
          label="只看收藏"
          selected={starred}
          onClick={() => setStarred(!starred)}
        />
        <IconButton icon={Bell} label="通知" badge={<Badge />} />
        <IconButton icon={Pencil} label="改名" shortcut="mod+e" />
      </Row>
    </>
  );
}
