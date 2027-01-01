import { Ellipsis, Inbox } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Avatar } from "@ui/admin/avatar";
import { Badge } from "@ui/admin/badge";
import { Button } from "@ui/admin/button";
import { Card } from "@ui/admin/card";
import { Checkbox } from "@ui/admin/checkbox";
import { DropdownMenu, MenuItem } from "@ui/admin/dropdown-menu";
import { IconButton } from "@ui/admin/icon-button";
import { Link } from "@ui/admin/link";
import { ListGroup, ListRow } from "@ui/admin/list-item";
import { ProgressBar } from "@ui/admin/progress-bar";
import { StatusDot } from "@ui/admin/status-dot";
import { Switch } from "@ui/admin/switch";
import { Tag } from "@ui/admin/tag";
import plant from "../../assets/photos/plant-shop.jpg";
import { Axis, Case, nothing } from "../matrix";

const STATES = [
  { value: "live", label: "能点" },
  { value: "still", label: "不能点" },
  { value: "selected", label: "选中" },
  { value: "disabled", label: "禁用" },
] as const;
type State = (typeof STATES)[number]["value"];

const PLACES = [
  { value: "surface", label: "白板上" },
  { value: "card", label: "卡片里" },
  { value: "page", label: "页面上" },
] as const;
type Where = (typeof PLACES)[number]["value"];

/** 行的前面放什么 */
const LEADINGS: { name: string; node?: ReactNode }[] = [
  { name: "前面不放" },
  { name: "前面放图标", node: <Inbox size={20} className="mt-px shrink-0" /> },
  {
    name: "前面放头像，带角标",
    node: <Avatar name="头像" badge={<Badge />} badgePosition="bottom" />,
  },
  {
    name: "前面放图片",
    node: <img src={plant} alt="" className="size-11 shrink-0 rounded-ui-sm object-cover" />,
  },
];

/** 两行字。说明不另外写颜色时跟着行变淡 */
const Words = ({ title, note }: { title: string; note?: string }) => (
  <>
    <span className="truncate font-ui-medium">{title}</span>
    {note && <span className="truncate text-ui-sm">{note}</span>}
  </>
);

/** 后面放的东西一行一种 */
function Rows({ leading, state }: { leading?: ReactNode; state: State }) {
  const [on, setOn] = useState(true);
  const row = {
    leading,
    selected: state === "selected",
    disabled: state === "disabled",
    onClick: state === "live" || state === "selected" ? nothing : undefined,
  };
  return (
    <ListGroup label="行">
      <ListRow {...row}>
        <Words title="后面不放" note="第二行的说明" />
      </ListRow>
      <ListRow {...row} trailing={<span className="text-ui-xs/5.5">09:41</span>}>
        <Words title="文字" note="时间和第一行字对齐" />
      </ListRow>
      <ListRow {...row} trailing={<Tag>标签</Tag>}>
        <Words title="标签" />
      </ListRow>
      <ListRow {...row} trailing={<StatusDot tone="success">已启用</StatusDot>}>
        <Words title="状态点" />
      </ListRow>
      <ListRow {...row} trailing={<Badge count={12} />}>
        <Words title="徽标" />
      </ListRow>
      <ListRow
        {...row}
        className="items-center"
        trailing={<Switch aria-label="开关" checked={on} onCheckedChange={setOn} />}
      >
        <Words title="开关" note="两行字，开关居中" />
      </ListRow>
      <ListRow
        {...row}
        className="items-center"
        trailing={<Checkbox aria-label="勾选" checked={on} onCheckedChange={setOn} />}
      >
        <Words title="勾选" />
      </ListRow>
      <ListRow
        {...row}
        className="items-center"
        trailing={
          <Button size="sm" variant="outline">
            按钮
          </Button>
        }
      >
        <Words title="按钮" />
      </ListRow>
      <ListRow
        {...row}
        className="items-center"
        trailing={
          <DropdownMenu align="end" trigger={<IconButton size="sm" icon={Ellipsis} label="更多" />}>
            <MenuItem>操作</MenuItem>
          </DropdownMenu>
        }
      >
        <Words title="图标按钮，点开菜单" />
      </ListRow>
      <ListRow {...row} trailing={<Link onClick={nothing}>链接</Link>}>
        <Words title="链接" />
      </ListRow>
      <ListRow
        {...row}
        trailing={
          <span className="flex flex-col items-end gap-1">
            <span className="text-ui-xs">昨天</span>
            <Badge count={3} />
          </span>
        }
        footer={
          <>
            <Button size="sm">同意</Button>
            <Button size="sm" variant="outline">
              拒绝
            </Button>
          </>
        }
      >
        <Words title="下面放两个按钮" note="点按钮不算点整行" />
      </ListRow>
      <ListRow {...row} footer={<ProgressBar value={64} label="进度" className="w-50" />}>
        <Words title="下面放进度条" />
      </ListRow>
      <ListRow {...row} trailing={<Tag>后面的标签很长很长</Tag>}>
        <Words
          title="标题很长很长很长很长很长很长很长很长很长很长很长很长很长很长"
          note="说明也很长很长很长很长很长很长很长很长很长很长很长很长很长很长很长"
        />
      </ListRow>
    </ListGroup>
  );
}

/**
 * 列表行的前面和后面一样样换：前面四种一组一种，后面一行一种。再换状态和放在哪里。
 * 后面放了能点的控件时，点控件不算点整行；行禁用了，里面的控件也不能点
 */
export function InRowsMatrix() {
  const [state, setState] = useState<State>("live");
  const [where, setWhere] = useState<Where>("surface");
  const groups = (
    <div className="grid gap-6 md:grid-cols-2">
      {LEADINGS.map(({ name, node }) => (
        <Case key={name} label={name}>
          <Rows leading={node} state={state} />
        </Case>
      ))}
    </div>
  );
  return (
    <>
      <Axis label="状态" options={STATES} value={state} onValueChange={setState} />
      <Axis label="位置" options={PLACES} value={where} onValueChange={setWhere} />
      {where === "card" ? (
        <Card>{groups}</Card>
      ) : where === "page" ? (
        <div className="rounded-ui-lg bg-ui-bg-page p-4 ground-ui-page">{groups}</div>
      ) : (
        groups
      )}
    </>
  );
}
