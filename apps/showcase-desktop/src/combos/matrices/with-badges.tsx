import { Bell, FileText, Inbox, Star } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Avatar } from "@ui/desktop/avatar";
import { Badge } from "@ui/desktop/badge";
import { IconButton } from "@ui/desktop/icon-button";
import { ListItem, ListRow, ListTitle } from "@ui/desktop/list-item";
import { SegmentedControl } from "@ui/desktop/segmented-control";
import { Sidebar, SidebarGroup, SidebarItem } from "@ui/desktop/sidebar";
import { Tabs } from "@ui/desktop/tabs";
import { Toolbar } from "@ui/desktop/toolbar";
import photo from "../../assets/photos/friends-back.jpg";
import { Axis, Case, type Ground, GROUND_NAMES, Swatch } from "../matrix";

const BADGES: readonly { key: string; name: string; node: ReactNode }[] = [
  { key: "dot", name: "圆点", node: <Badge /> },
  { key: "one", name: "一位", node: <Badge count={3} /> },
  { key: "two", name: "两位", node: <Badge count={12} /> },
  { key: "many", name: "超过 99", node: <Badge count={128} /> },
  { key: "text", name: "文字", node: <Badge text="新" /> },
  { key: "gray", name: "灰的", node: <Badge tone="neutral" count={12} /> },
  { key: "zero", name: "是 0", node: <Badge count={0} /> },
];

const AVATARS = ["sm", "md", "lg", "xl"] as const;

const GROUNDS: readonly { value: Ground; label: string }[] = [
  { value: "page", label: "窗口底色" },
  { value: "surface", label: "白卡片" },
  { value: "raised", label: "浮起来" },
  { value: "sunken", label: "凹陷" },
  { value: "image", label: "图片" },
];

const ROW =
  "grid grid-cols-[repeat(7,minmax(3.5rem,1fr))] items-center justify-items-start gap-y-4";

/** 一种放徽标的地方，七种徽标各放一个 */
const Line = ({ children }: { children: (badge: ReactNode) => ReactNode }) =>
  BADGES.map(({ key, node }) => <span key={key}>{children(node)}</span>);

function Corners({ ground }: { ground: Ground }) {
  return (
    <div className={ROW}>
      {BADGES.map(({ key, name }) => (
        <span key={key} className="text-ui-xs text-(color:--ui-ground-text)">
          {name}
        </span>
      ))}
      {/* 没有底色的图标按钮不放在图上 */}
      {ground !== "image" && (
        <>
          <Line>{(badge) => <IconButton icon={Bell} label="小" size="sm" badge={badge} />}</Line>
          <Line>{(badge) => <IconButton icon={Bell} label="中" badge={badge} />}</Line>
          <Line>{(badge) => <IconButton icon={Bell} label="大" size="lg" badge={badge} />}</Line>
          <Line>{(badge) => <IconButton icon={Star} label="选中" selected badge={badge} />}</Line>
          <Line>{(badge) => <IconButton icon={Bell} label="禁用" disabled badge={badge} />}</Line>
        </>
      )}
      <Line>
        {(badge) => <IconButton icon={Bell} label="有底色" variant="subtle" badge={badge} />}
      </Line>
      <Line>
        {(badge) => (
          <IconButton icon={Star} label="有底色、选中" variant="subtle" selected badge={badge} />
        )}
      </Line>
      <Line>
        {(badge) => <IconButton icon={Bell} label="主要" variant="primary" badge={badge} />}
      </Line>
      {(["top", "bottom"] as const).map((position) =>
        AVATARS.map((size) => (
          <Line key={position + size}>
            {(badge) => (
              <Avatar
                name="张三"
                size={size}
                image={size === "xl" ? photo : undefined}
                badge={badge}
                badgePosition={position}
              />
            )}
          </Line>
        )),
      )}
    </div>
  );
}

/** 写在文字后面的：标签页、分段按钮、侧边栏、列表行、工具栏的标题 */
function Inline() {
  const [tab, setTab] = useState("dot");
  const [segment, setSegment] = useState("dot");
  const items = BADGES.map(({ key, name, node }) => ({ value: key, label: name, badge: node }));
  return (
    <>
      <Tabs label="标签页" items={items} value={tab} onValueChange={setTab} />
      <div className="flex flex-wrap gap-4">
        {[items.slice(0, 4), items.slice(4)].map((options, index) => (
          <SegmentedControl
            key={index}
            label="分段按钮"
            options={options}
            value={segment}
            onValueChange={setSegment}
          />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-x-6 gap-y-1">
        {[false, true].map((selected) =>
          BADGES.map(({ key, name, node }) => (
            <ListRow
              key={`${key}${selected}`}
              leading={<FileText size={16} />}
              selected={selected}
              badge={node}
              trailing="昨天"
            >
              <ListTitle>{name}</ListTitle>
            </ListRow>
          )),
        )}
      </div>
      <ListItem title="列表项后面的小字里" trailing={<Badge count={3} />} />
    </>
  );
}

function Sidebars() {
  const [at, setAt] = useState("gray");
  return (
    <div className="flex items-start gap-3">
      {[false, true].map((collapsed) => (
        <Sidebar
          key={String(collapsed)}
          label={collapsed ? "图标栏" : "侧边栏"}
          collapsed={collapsed}
          className="h-fit"
        >
          <SidebarGroup>
            {BADGES.map(({ key, name, node }) => (
              <SidebarItem
                key={key}
                icon={Inbox}
                badge={node}
                selected={at === key}
                onClick={() => setAt(key)}
              >
                {name}
              </SidebarItem>
            ))}
          </SidebarGroup>
        </Sidebar>
      ))}
    </div>
  );
}

/** 七种徽标放在每个能放徽标的地方：角上的和文字后面的 */
export function WithBadgesMatrix() {
  const [ground, setGround] = useState<Ground>("page");
  return (
    <div className="flex flex-col gap-8">
      <Axis label="放在" options={GROUNDS} value={ground} onValueChange={setGround} />
      <Case label={`角上的，${GROUND_NAMES[ground]}`}>
        <Swatch ground={ground}>
          <Corners ground={ground} />
        </Swatch>
      </Case>
      {ground !== "image" && (
        <Case label={`文字后面的，${GROUND_NAMES[ground]}`}>
          <Swatch ground={ground} className="flex flex-col gap-4">
            <Inline />
          </Swatch>
        </Case>
      )}
      <Case label="侧边栏，展开和收成图标栏">
        <Sidebars />
      </Case>
      <Case label="工具栏的标题后面" className="gap-4">
        {BADGES.map(({ key, name, node }) => (
          <Toolbar key={key} title={name} badge={node} />
        ))}
      </Case>
    </div>
  );
}
