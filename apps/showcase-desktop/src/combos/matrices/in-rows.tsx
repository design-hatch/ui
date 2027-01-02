import { Ellipsis, FileText, Inbox, Settings } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Avatar } from "@ui/desktop/avatar";
import { Badge } from "@ui/desktop/badge";
import { Button } from "@ui/desktop/button";
import { Checkbox } from "@ui/desktop/checkbox";
import { ColorField } from "@ui/desktop/color-field";
import { ControlGroup, ControlRow } from "@ui/desktop/control-row";
import { DateField } from "@ui/desktop/date-field";
import { MenuDivider, MenuItem } from "@ui/desktop/dropdown-menu";
import { HotkeyField } from "@ui/desktop/hotkey-field";
import { IconButton } from "@ui/desktop/icon-button";
import { ImageFill } from "@ui/desktop/image-fill";
import { Kbd } from "@ui/desktop/kbd";
import { Link } from "@ui/desktop/link";
import { List, ListDescription, ListRow, ListTitle } from "@ui/desktop/list-item";
import { NumberField } from "@ui/desktop/number-field";
import { ProgressBar } from "@ui/desktop/progress-bar";
import { SegmentedControl } from "@ui/desktop/segmented-control";
import { SelectField } from "@ui/desktop/select-field";
import { Sidebar, SidebarGroup, SidebarItem } from "@ui/desktop/sidebar";
import { Slider } from "@ui/desktop/slider";
import { Switch } from "@ui/desktop/switch";
import { Tag } from "@ui/desktop/tag";
import { TextField } from "@ui/desktop/text-field";
import { TrayMenu } from "@ui/desktop/tray-menu";
import photo from "../../assets/photos/coffee-pastry.jpg";
import { Axis, Case, Cases, CHOICES, Swatch } from "../matrix";

const STATES = [
  { value: "plain", label: "平时" },
  { value: "selected", label: "选中" },
  { value: "disabled", label: "禁用" },
] as const;
type State = (typeof STATES)[number]["value"];

const nothing = () => {};
const LONG = "名称很长很长很长很长很长很长很长很长很长很长很长很长很长";
const more = <IconButton icon={Ellipsis} label="更多" size="sm" />;

/** 前面放什么。单行的用小的，双行的用大的 */
const LEADINGS: readonly { name: string; node: (tall: boolean) => ReactNode }[] = [
  { name: "前面不放", node: () => undefined },
  { name: "前面放图标", node: () => <FileText size={16} /> },
  {
    name: "前面放头像，带徽标",
    node: (tall) => <Avatar name="张三" size={tall ? "md" : "sm"} badge={<Badge />} />,
  },
  {
    name: "前面放图片",
    node: (tall) => (
      <ImageFill src={photo} icon={FileText} className={tall ? "size-10" : "size-6"} />
    ),
  },
];

/** 后面放什么，一行一种。操作要鼠标停上去才出来，换掉那段文字 */
const TRAILINGS: readonly {
  name: string;
  trailing?: ReactNode;
  badge?: ReactNode;
  actions?: ReactNode;
}[] = [
  { name: "后面不放" },
  { name: "文字", trailing: "昨天" },
  { name: "文字和操作", trailing: "昨天", actions: more },
  { name: "标签", trailing: <Tag tone="success">标签</Tag> },
  { name: "灰标签", trailing: <Tag>标签</Tag> },
  { name: "徽标", badge: <Badge count={3} /> },
  { name: "灰徽标和操作", badge: <Badge tone="neutral" count={12} />, actions: more },
  { name: "头像", trailing: <Avatar name="李四" size="sm" /> },
  { name: "键帽", trailing: <Kbd shortcut="mod+k" /> },
  { name: "进度条", trailing: <ProgressBar label="进度" hideLabel value={40} className="w-20" /> },
  { name: LONG, trailing: "昨天", badge: <Badge count={128} /> },
];

/** 能选的列表由 items 决定哪几行选中、哪几行禁用，和页面里一样 */
function ListRows({ leading, tall, state }: { leading: number; tall: boolean; state: State }) {
  const items = TRAILINGS.map(({ name }, index) => ({
    key: String(index),
    label: name,
    disabled: state === "disabled",
  }));
  const [picked, setPicked] = useState<ReadonlySet<string>>();
  const all = new Set(state === "selected" ? items.map(({ key }) => key) : []);
  return (
    <List
      label="列表行"
      items={items}
      lines={tall ? 2 : 1}
      selected={picked ?? all}
      onSelectedChange={setPicked}
    >
      {({ key }) => {
        const { name, ...rest } = TRAILINGS[Number(key)] ?? { name: "" };
        return (
          <ListRow leading={LEADINGS[leading]?.node(tall)} {...rest}>
            <ListTitle>{name}</ListTitle>
            {tall && <ListDescription>第二行的说明</ListDescription>}
          </ListRow>
        );
      }}
    </List>
  );
}

/** 侧边栏的一项：后面的徽标和操作，展开和收成图标栏各一份 */
function SidebarRows({ state, collapsed }: { state: State; collapsed: boolean }) {
  const item = {
    icon: Inbox,
    selected: state === "selected",
    disabled: state === "disabled",
    onClick: nothing,
  };
  return (
    <Sidebar label={collapsed ? "图标栏" : "侧边栏"} collapsed={collapsed} className="h-fit">
      <SidebarGroup title="一组" actions={more}>
        <SidebarItem {...item}>后面不放</SidebarItem>
        <SidebarItem {...item} badge={<Badge count={3} />}>
          徽标
        </SidebarItem>
        <SidebarItem {...item} badge={<Badge tone="neutral" count={12} />}>
          灰徽标
        </SidebarItem>
        <SidebarItem {...item} badge={<Badge />}>
          圆点
        </SidebarItem>
        <SidebarItem {...item} badge={<Badge text="新" />}>
          文字徽标
        </SidebarItem>
        <SidebarItem {...item} actions={more}>
          操作
        </SidebarItem>
        <SidebarItem {...item} badge={<Badge count={128} />} actions={more}>
          {LONG}
        </SidebarItem>
      </SidebarGroup>
    </Sidebar>
  );
}

/** 菜单里的一项。托盘菜单一直开着，正好把菜单项摆出来看 */
function MenuRows({ state }: { state: State }) {
  const item = {
    disabled: state === "disabled",
    selected: state === "selected" || undefined,
  };
  return (
    <TrayMenu header="菜单项" autoFocus={false} onClose={nothing}>
      <MenuItem {...item}>前后都不放</MenuItem>
      <MenuItem {...item} icon={FileText}>
        图标
      </MenuItem>
      <MenuItem {...item} icon={FileText} shortcut="mod+shift+k">
        快捷键
      </MenuItem>
      <MenuItem {...item} icon={FileText} trailing="后面的字">
        文字
      </MenuItem>
      <MenuItem {...item} icon={FileText} trailing={<Badge count={3} />}>
        徽标
      </MenuItem>
      <MenuItem {...item} icon={FileText} trailing={<Tag tone="info">标签</Tag>}>
        标签
      </MenuItem>
      <MenuItem {...item} leading={<Avatar name="张三" size="sm" />} description="第二行的说明">
        头像，两行
      </MenuItem>
      <MenuItem {...item} leading={<Avatar name="李四" size="sm" badge={<Badge />} />}>
        头像带徽标
      </MenuItem>
      <MenuItem {...item} icon={FileText} trailing="后面的字" shortcut="mod+k">
        {LONG}
      </MenuItem>
      <MenuDivider />
      <MenuItem {...item} icon={FileText} shortcut="delete" danger>
        危险的
      </MenuItem>
    </TrayMenu>
  );
}

/** 控件行：右边放每一种控件。禁用只传给这一行 */
function ControlRows({ disabled }: { disabled: boolean }) {
  const row = { disabled, description: "一句说明" };
  const field = { label: "控件", hideLabel: true, className: "w-44" } as const;
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(26rem,1fr))] items-start gap-6">
      <ControlGroup title="左边有图标">
        <ControlRow {...row} icon={Settings} title="开关">
          {(control) => <Switch {...control} defaultChecked />}
        </ControlRow>
        <ControlRow {...row} icon={Settings} title="复选">
          {(control) => <Checkbox {...control} defaultChecked />}
        </ControlRow>
        <ControlRow {...row} icon={Settings} title="选择框">
          <SelectField {...field} options={CHOICES} defaultValue="one" />
        </ControlRow>
        <ControlRow {...row} icon={Settings} title="分段按钮">
          <SegmentedControl label="分段按钮" options={CHOICES} defaultValue="one" />
        </ControlRow>
        <ControlRow {...row} icon={Settings} title="按钮">
          <Button variant="secondary">次要</Button>
        </ControlRow>
        <ControlRow {...row} icon={Settings} title="两个按钮">
          <div className="flex gap-2">
            <Button variant="ghost">文字</Button>
            <Button variant="danger">危险</Button>
          </div>
        </ControlRow>
        <ControlRow {...row} icon={Settings} title="图标按钮">
          <div className="flex gap-2">
            <IconButton icon={Ellipsis} label="更多" />
            <IconButton icon={Ellipsis} label="有底色的更多" variant="subtle" />
          </div>
        </ControlRow>
        <ControlRow {...row} icon={Settings} title="头像和链接">
          <div className="flex items-center gap-2">
            <Avatar name="张三" size="sm" />
            <Link href="#top">链接</Link>
          </div>
        </ControlRow>
      </ControlGroup>
      <ControlGroup title="左边没有图标">
        <ControlRow {...row} title="文本框">
          <TextField {...field} defaultValue="内容" />
        </ControlRow>
        <ControlRow {...row} title="数字框">
          <NumberField {...field} defaultValue={12} unit="毫米" />
        </ControlRow>
        <ControlRow {...row} title="日期框">
          <DateField {...field} defaultValue="2026-12-26" />
        </ControlRow>
        <ControlRow {...row} title="快捷键录入">
          <HotkeyField {...field} value="mod+shift+k" onValueChange={nothing} />
        </ControlRow>
        <ControlRow {...row} title="颜色框">
          <ColorField {...field} defaultValue="#3478F6" />
        </ControlRow>
        <ControlRow {...row} title="滑块">
          <Slider label="滑块" hideLabel className="w-44" defaultValue={40} />
        </ControlRow>
        <ControlRow {...row} title="标签" trailing={<Tag tone="success">标签</Tag>} />
        <ControlRow {...row} title="点了进入下一级" trailing="现在的值" onClick={nothing} />
        <ControlRow
          {...row}
          title={`标题${LONG}`}
          description={`说明${LONG}`}
          trailing={LONG}
          onClick={nothing}
        />
      </ControlGroup>
    </div>
  );
}

/** 四种行，前后能放的东西一样样换。鼠标停在一行上，看操作出来时有没有挤到别的 */
export function InRowsMatrix() {
  const [state, setState] = useState<State>("plain");
  return (
    <div className="flex flex-col gap-8">
      <Axis label="状态" options={STATES} value={state} onValueChange={setState} />
      <Cases>
        {[false, true].map((tall) =>
          LEADINGS.map(({ name }, leading) => (
            <Case key={`${name}${tall}`} label={`列表行，${tall ? "双行" : "单行"}，${name}`}>
              <Swatch ground="surface" className="p-2">
                <ListRows key={state} leading={leading} tall={tall} state={state} />
              </Swatch>
            </Case>
          )),
        )}
        <Case label="侧边栏的一项，展开和收起">
          <div className="flex items-start gap-3">
            <SidebarRows state={state} collapsed={false} />
            <SidebarRows state={state} collapsed />
          </div>
        </Case>
        <Case label="菜单项">
          <MenuRows state={state} />
        </Case>
      </Cases>
      <Case label="控件行（没有选中的样子）">
        <ControlRows disabled={state === "disabled"} />
      </Case>
    </div>
  );
}
