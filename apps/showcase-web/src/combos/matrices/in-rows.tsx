import { ChevronRight, Ellipsis, Inbox, Zap } from "lucide-react";
import { type ReactNode, useState } from "react";
import { ActionTarget, stretched } from "@ui/web/action-target";
import { Avatar } from "@ui/web/avatar";
import { AvatarGroup } from "@ui/web/avatar-group";
import { Badge } from "@ui/web/badge";
import { Button } from "@ui/web/button";
import { Card } from "@ui/web/card";
import { Checkbox } from "@ui/web/checkbox";
import { FeatureIcon } from "@ui/web/feature-icon";
import { IconButton } from "@ui/web/icon-button";
import { Link } from "@ui/web/link";
import { ListRow } from "@ui/web/list-row";
import { ProgressRing } from "@ui/web/progress-ring";
import { SideNav, SideNavBranch, SideNavGroup, SideNavItem } from "@ui/web/side-nav";
import { Spinner } from "@ui/web/spinner";
import { StatusIcon } from "@ui/web/status-icon";
import { Switch } from "@ui/web/switch";
import { Tag } from "@ui/web/tag";
import teamTable from "../../assets/photos/team-table.jpg";
import { Axis, Case, NOWHERE, Swatch } from "../matrix";

const nothing = () => {};

const LEADINGS: { name: string; node?: ReactNode }[] = [
  { name: "前面不放" },
  { name: "前面放图标", node: <Inbox size={20} className="shrink-0 text-ui-text-secondary" /> },
  { name: "前面放功能图标", node: <FeatureIcon size="sm" icon={<Zap />} /> },
  {
    name: "前面放头像，带徽标",
    node: <Avatar name="头像" badge={<Badge tone="success" />} badgePosition="bottom" />,
  },
  {
    name: "前面放图片",
    node: <img src={teamTable} alt="" className="size-14 shrink-0 rounded-ui-lg object-cover" />,
  },
];

const gray = "shrink-0 text-ui-md text-ui-text-secondary";
const chevron = <ChevronRight size={20} className="shrink-0 text-ui-text-secondary" />;

/** 一行一种：后面放的，和中间那几行字 */
const TRAILINGS: { name: string; note?: string; node?: ReactNode }[] = [
  { name: "后面不放" },
  {
    name: "文字和箭头",
    node: (
      <>
        <span className={gray}>文字</span>
        {chevron}
      </>
    ),
  },
  { name: "标签", note: "第二行的说明", node: <Tag tone="brand">标签</Tag> },
  {
    name: "上下两样",
    note: "第二行的说明",
    node: (
      <span className="flex shrink-0 flex-col items-end gap-1">
        <span className="text-ui-sm text-ui-text-tertiary">09:41</span>
        <Badge count={12} />
      </span>
    ),
  },
  { name: "开关", node: <Switch aria-label="开关" defaultChecked /> },
  { name: "复选", node: <Checkbox aria-label="复选" defaultChecked /> },
  {
    name: "按钮",
    note: "第二行的说明",
    node: (
      <Button size="md" variant="secondary">
        按钮
      </Button>
    ),
  },
  {
    name: "链接",
    node: (
      <Link href={NOWHERE} variant="arrow" className="shrink-0">
        链接
      </Link>
    ),
  },
  {
    name: "两个图标按钮",
    node: (
      <span className="flex shrink-0">
        <IconButton icon={<Inbox />} label="3 条没看" badge={<Badge count={3} />} />
        <IconButton icon={<Ellipsis />} label="更多" />
      </span>
    ),
  },
  {
    name: "头像组",
    node: (
      <AvatarGroup max={2} total={12}>
        <Avatar name="甲" size="sm" />
        <Avatar name="乙" size="sm" />
      </AvatarGroup>
    ),
  },
  {
    name: "转圈和状态图标",
    node: (
      <>
        <Spinner />
        <StatusIcon tone="success" />
      </>
    ),
  },
  { name: "环形进度", note: "第二行的说明", node: <ProgressRing label="环形进度" value={40} /> },
  {
    name: "标题很长很长很长很长很长很长很长很长很长很长",
    note: "说明也很长很长很长很长很长很长很长很长很长很长很长很长很长很长",
    node: (
      <>
        <span className={gray}>很长的文字</span>
        {chevron}
      </>
    ),
  },
  {
    name: "一整串没有空格",
    note: "averyveryveryveryveryverylongword@example.com",
    node: <Tag>标签</Tag>,
  },
];

const STATES = [
  { value: "still", label: "不能点" },
  { value: "press", label: "整行能点" },
] as const;

type State = (typeof STATES)[number]["value"];

/** 整行能点时，链接铺满整行，后面能单独点的要浮在上面 */
function Rows({ leading, state }: { leading?: ReactNode; state: State }) {
  return (
    <ul className="flex flex-col gap-5">
      {TRAILINGS.map(({ name, note, node }) => (
        <ListRow
          key={name}
          as="li"
          leading={leading}
          trailing={
            node && state === "press" ? (
              <span className="relative z-1 flex shrink-0 items-center gap-3">{node}</span>
            ) : (
              node
            )
          }
          className={state === "press" ? "relative" : undefined}
        >
          <span className="text-ui-lg font-ui-medium text-ui-text-primary">
            {state === "press" ? (
              <ActionTarget onClick={nothing} className={stretched}>
                {name}
              </ActionTarget>
            ) : (
              name
            )}
          </span>
          {note && <span className="text-ui-md text-ui-text-secondary">{note}</span>}
        </ListRow>
      ))}
    </ul>
  );
}

/** 侧边目录的一条也是一行：前面放图标，后面放数量、标签。放进对话框时每一行高一些 */
const Nav = ({ sticky }: { sticky: boolean }) => (
  <SideNav label={sticky ? "侧边目录" : "放进对话框的"} sticky={sticky} className="static">
    <SideNavGroup title="一组">
      <SideNavItem
        href={NOWHERE}
        current={sticky}
        leading={<Inbox />}
        trailing={<Badge count={12} />}
      >
        前面图标，后面数字
      </SideNavItem>
      <SideNavItem href={NOWHERE} leading={<Inbox />} trailing={<Tag>标签</Tag>}>
        前面图标，后面标签
      </SideNavItem>
      <SideNavItem href={NOWHERE} trailing={<Badge text="新" />}>
        名字很长很长很长很长很长很长很长很长
      </SideNavItem>
      <SideNavBranch label="下面还有一级" leading={<Inbox />} trailing={<Badge count={3} />}>
        <SideNavItem href={NOWHERE} current={!sticky} trailing={<Badge />}>
          后面放圆点
        </SideNavItem>
        <SideNavItem href={NOWHERE}>第二级</SideNavItem>
      </SideNavBranch>
    </SideNavGroup>
  </SideNav>
);

/** 列表行前面五种一组一种，后面十几种一行一种。放在页面上和卡片里各看一遍，再换整行能不能点 */
export function InRowsMatrix() {
  const [state, setState] = useState<State>("still");
  const grid = "grid grid-cols-1 items-start gap-10 ui-tablet:grid-cols-2 ui-desktop:grid-cols-3";
  const groups = LEADINGS.map(({ name, node }) => (
    <Case key={name} label={name}>
      <Rows leading={node} state={state} />
    </Case>
  ));
  return (
    <div className="flex flex-col gap-10">
      <Axis label="状态" options={STATES} value={state} onValueChange={setState} />
      <div className={grid}>{groups}</div>
      <Card>
        <div className={grid}>{groups}</div>
      </Card>
      <div className={grid}>
        <Case label="侧边目录" className="max-ui-desktop:hidden">
          <Nav sticky />
        </Case>
        <Case label="侧边目录，放进对话框的">
          <Swatch surface="raised">
            <Nav sticky={false} />
          </Swatch>
        </Case>
      </div>
    </div>
  );
}
