import { Bell, Menu, Pencil, Search, X } from "lucide-react";
import { Badge } from "@ui/web/badge";
import { IconButton, type IconButtonVariant } from "@ui/web/icon-button";
import meetingTable from "../../assets/photos/meeting-table.jpg";
import { Row } from "../../row";

const VARIANTS: { variant: IconButtonVariant; label: string }[] = [
  { variant: "ghost", label: "无底" },
  { variant: "subtle", label: "浅灰底" },
  { variant: "elevated", label: "白底" },
  { variant: "primary", label: "品牌色" },
];

export function IconButtonDemo() {
  return (
    <div className="flex flex-col gap-4">
      {VARIANTS.map(({ variant, label }) => (
        <Row key={variant} label={label}>
          <IconButton variant={variant} size="lg" icon={<Search />} label="搜索" />
          <IconButton variant={variant} icon={<Menu />} label="打开菜单" />
          <IconButton variant={variant} size="sm" icon={<Pencil />} label="修改" />
          <IconButton variant={variant} icon={<X />} label="关闭" disabled />
        </Row>
      ))}
      <Row label="带角标">
        <IconButton icon={<Bell />} label="通知，有新的" badge={<Badge />} />
        <IconButton icon={<Bell />} label="通知，3 条没看" badge={<Badge count={3} />} />
        <IconButton
          variant="elevated"
          size="lg"
          icon={<Bell />}
          label="通知，120 条没看"
          badge={<Badge count={120} />}
        />
      </Row>
      <Row label="照片上">
        <div className="relative overflow-hidden rounded-ui-2xl">
          <img src={meetingTable} alt="" className="h-32 w-80 object-cover" />
          <div className="absolute inset-0 flex items-center justify-center gap-3 ground-ui-media">
            <IconButton variant="subtle" size="lg" icon={<Search />} label="放大" />
            <IconButton variant="subtle" icon={<X />} label="关闭" />
          </div>
        </div>
      </Row>
    </div>
  );
}
