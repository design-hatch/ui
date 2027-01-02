import { Bell, Inbox, List } from "lucide-react";
import type { ReactNode } from "react";
import { Avatar } from "@ui/admin/avatar";
import { Badge, type BadgeProps } from "@ui/admin/badge";
import { Button } from "@ui/admin/button";
import { IconButton } from "@ui/admin/icon-button";
import { ListGroup, ListRow } from "@ui/admin/list-item";
import { PageHeader } from "@ui/admin/page-header";
import { SideMenu } from "@ui/admin/side-menu";
import { Tabs } from "@ui/admin/tabs";
import { Case, nothing, type Surface, surfaceName, Swatch } from "../matrix";

const HERE = "/component/with-badges";

/** 圆点、一位、两位、放不下的、字，和是 0 的 */
const BADGES: [string, BadgeProps][] = [
  ["圆点", {}],
  ["一位", { count: 3 }],
  ["两位", { count: 12 }],
  ["超过 99", { count: 128 }],
  ["字", { text: "新", tone: "brand" }],
  ["只说明数量", { count: 12, tone: "neutral" }],
  ["0，不显示", { count: 0 }],
];

const SIZES = ["sm", "md", "lg"] as const;
const AVATARS = ["sm", "md", "lg", "xl"] as const;

/** 一种徽标放在每种图标按钮和头像上 */
function Row({ name, badge }: { name: string; badge: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <span className="w-20 shrink-0 text-ui-sm text-ui-text-secondary">{name}</span>
      {SIZES.map((size) => (
        <IconButton key={size} size={size} icon={Bell} label="图标按钮" badge={badge} />
      ))}
      <IconButton variant="outline" icon={Bell} label="描边的" badge={badge} />
      <IconButton variant="subtle" icon={Bell} label="浅底的" badge={badge} />
      <IconButton variant="primary" icon={Bell} label="主要的" badge={badge} />
      <IconButton icon={Bell} label="选中的" selected badge={badge} />
      <IconButton icon={Bell} label="禁用的" disabled badge={badge} />
      {AVATARS.map((size) => (
        <Avatar key={size} size={size} name="头像" badge={badge} />
      ))}
      {AVATARS.map((size) => (
        <Avatar key={size} size={size} name="头像" badge={badge} badgePosition="bottom" />
      ))}
      <Avatar name="" icon={Inbox} badge={badge} />
    </div>
  );
}

const SURFACES: Surface[] = ["page", "surface", "raised", "sunken"];

const items = BADGES.map(([label, props], index) => ({
  key: label,
  value: label,
  label,
  icon: index % 2 ? List : Inbox,
  href: HERE,
  badge: <Badge {...props} />,
}));
const tabs = items.map(({ value, label, badge }) => ({ value, label, badge }));

/** 七种徽标放在每个能放徽标的地方。叠在图标按钮和头像角上的，外面描一圈底色 */
export function WithBadgesMatrix() {
  const menu = {
    groups: [
      {
        items: items.map(({ key, label, icon, href, badge }) => ({
          key,
          label,
          icon,
          href,
          badge,
        })),
      },
    ],
    current: "一位",
  };
  return (
    <>
      {SURFACES.map((surface) => (
        <Case key={surface} label={surfaceName(surface)}>
          <Swatch surface={surface} className="flex flex-col gap-3">
            {BADGES.map(([name, props]) => (
              <Row
                key={name}
                name={name}
                badge={props.count === 0 ? undefined : <Badge {...props} />}
              />
            ))}
          </Swatch>
        </Case>
      ))}
      <Case label="标签页：下划线、带底色">
        <Tabs label="下划线" items={tabs} value="一位" onValueChange={nothing} />
        <Tabs variant="pill" label="带底色" items={tabs} value="一位" onValueChange={nothing} />
      </Case>
      <Case label="页头、按钮旁边、行的后面">
        <PageHeader title="标题" badge={<Badge count={12} tone="neutral" />} />
        <div className="flex flex-wrap items-center gap-3">
          {BADGES.map(([name, props]) => (
            <Button key={name} variant="outline">
              {name}
              <Badge {...props} />
            </Button>
          ))}
        </div>
        <ListGroup label="行" className="max-w-100">
          {BADGES.map(([name, props]) => (
            <ListRow key={name} trailing={<Badge {...props} />} onClick={nothing}>
              {name}
            </ListRow>
          ))}
        </ListGroup>
      </Case>
      <Case label="侧边菜单：展开、收起">
        <div className="flex h-100 gap-4">
          <SideMenu {...menu} />
          <SideMenu {...menu} collapsed />
        </div>
      </Case>
    </>
  );
}
