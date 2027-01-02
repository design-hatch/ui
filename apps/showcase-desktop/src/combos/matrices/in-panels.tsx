import { Ellipsis, FileText, Info } from "lucide-react";
import { type ReactNode, useState } from "react";
import { ActionRow } from "@ui/desktop/action-row";
import { Avatar } from "@ui/desktop/avatar";
import { Badge } from "@ui/desktop/badge";
import { Banner } from "@ui/desktop/banner";
import { Button } from "@ui/desktop/button";
import { Checkbox } from "@ui/desktop/checkbox";
import { ControlGroup, ControlRow } from "@ui/desktop/control-row";
import { Dialog, DialogClose, DialogSubmit } from "@ui/desktop/dialog";
import { Divider } from "@ui/desktop/divider";
import { MenuItem } from "@ui/desktop/dropdown-menu";
import { FloatingPanel, FloatingPanelToggle } from "@ui/desktop/floating-panel";
import { IconButton } from "@ui/desktop/icon-button";
import { InspectorGroup, InspectorRow } from "@ui/desktop/inspector";
import { Kbd } from "@ui/desktop/kbd";
import { Link } from "@ui/desktop/link";
import { List, ListItem } from "@ui/desktop/list-item";
import { NumberField } from "@ui/desktop/number-field";
import { PageState } from "@ui/desktop/page-state";
import { Popover, PopoverClose } from "@ui/desktop/popover";
import { ProgressBar } from "@ui/desktop/progress-bar";
import { SearchField } from "@ui/desktop/search-field";
import { SegmentedControl } from "@ui/desktop/segmented-control";
import { SelectField } from "@ui/desktop/select-field";
import { Switch } from "@ui/desktop/switch";
import { Tag } from "@ui/desktop/tag";
import { TextArea } from "@ui/desktop/text-area";
import { TextField } from "@ui/desktop/text-field";
import { TrayMenu } from "@ui/desktop/tray-menu";
import { Case, Cases, CHOICES } from "../matrix";

const nothing = () => {};

/** 放进每一种弹层的几批内容 */
const CONTENTS: readonly { key: string; name: string; node: ReactNode }[] = [
  {
    key: "form",
    name: "表单",
    node: (
      <div className="flex flex-col gap-3">
        <TextField label="文本框" placeholder="占位文字" required />
        <SelectField label="选择框" options={CHOICES} defaultValue="one" />
        <TextArea label="多行文本" placeholder="占位文字" rows={2} />
        <SegmentedControl label="分段按钮" options={CHOICES} defaultValue="one" />
        <Checkbox defaultChecked>勾选</Checkbox>
      </div>
    ),
  },
  {
    key: "list",
    name: "列表",
    node: (
      <div className="flex flex-col gap-3">
        <SearchField placeholder="搜索框" />
        <List label="列表">
          <ListItem icon={FileText} title="第一项" trailing="昨天" onClick={nothing} />
          <ListItem icon={FileText} title="第二项" trailing="昨天" selected onClick={nothing} />
          <ListItem
            icon={FileText}
            title="第三项"
            trailing={<Tag>标签</Tag>}
            actions={<IconButton icon={Ellipsis} label="更多" size="sm" />}
            onClick={nothing}
          />
        </List>
        <Divider />
        <div className="flex flex-wrap items-center gap-2">
          <Avatar name="张三" badge={<Badge />} />
          <Tag tone="success">标签</Tag>
          <Badge tone="neutral" count={12} />
          <Kbd shortcut="mod+k" />
          <Link href="#top">链接</Link>
          <IconButton icon={Info} label="有底色的图标按钮" variant="subtle" />
          <Button variant="secondary">次要</Button>
        </div>
      </div>
    ),
  },
  {
    key: "rows",
    name: "控件行",
    node: (
      <div className="flex flex-col gap-3">
        <Banner tone="warning" title="横幅" message="一句说明" />
        <ControlGroup title="控件组">
          <ControlRow title="开关" description="一句说明">
            {(control) => <Switch {...control} defaultChecked />}
          </ControlRow>
          <ControlRow title="下一级" trailing="现在的值" onClick={nothing} />
        </ControlGroup>
        <div>
          <InspectorGroup title="检查器的一组">
            <InspectorRow label="大小">
              <NumberField compact label="宽" prefix="宽" defaultValue={12} />
              <NumberField compact label="高" prefix="高" defaultValue={12} />
            </InspectorRow>
            <InspectorRow label="锁定" trailing={<Switch aria-label="锁定" />} />
          </InspectorGroup>
        </div>
        <ProgressBar label="进度条" value={40} />
      </div>
    ),
  },
  {
    key: "state",
    name: "整页状态",
    node: <PageState size="sm" icon={FileText} title="还没有内容" message="一句说明" />,
  },
  {
    key: "long",
    name: "很长",
    node: (
      <div className="flex flex-col gap-3">
        {Array.from({ length: 12 }, (_, index) => (
          <TextField key={index} label={`第 ${index + 1} 个文本框`} defaultValue="内容" />
        ))}
      </div>
    ),
  },
];

const actions = (
  <ActionRow
    primary={<DialogSubmit>提交</DialogSubmit>}
    cancel={<DialogClose>取消</DialogClose>}
    other={<DialogClose>第三种</DialogClose>}
  />
);

function Dialogs() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="flex flex-wrap gap-2">
      {CONTENTS.map(({ key, name, node }) => (
        <div key={key}>
          <Button variant="secondary" onClick={() => setOpen(key)}>
            {`对话框，${name}`}
          </Button>
          <Dialog
            open={open === key}
            onOpenChange={(next) => !next && setOpen(null)}
            title={`对话框里放${name}`}
            message="一句说明"
            actions={actions}
          >
            {node}
          </Dialog>
        </div>
      ))}
    </div>
  );
}

const Popovers = () => (
  <div className="flex flex-wrap gap-2">
    {CONTENTS.map(({ key, name, node }) => (
      <Popover
        key={key}
        title={`浮层里放${name}`}
        trigger={<Button variant="secondary">{`浮层，${name}`}</Button>}
        footer={
          <ActionRow
            primary={<PopoverClose render={<Button>应用</Button>} />}
            cancel={<PopoverClose render={<Button variant="secondary">取消</Button>} />}
          />
        }
      >
        {node}
      </Popover>
    ))}
  </div>
);

/** 托盘菜单最上面那块自己放内容，下面只放菜单项 */
const TRAY_HEADERS: readonly { name: string; node: ReactNode }[] = [
  { name: "文字", node: "一行字" },
  {
    name: "头像和标签",
    node: (
      <>
        <Avatar name="张三" badge={<Badge />} />
        <span className="min-w-0 flex-1 truncate font-ui-semibold">名称</span>
        <Tag tone="success">标签</Tag>
      </>
    ),
  },
  { name: "进度条", node: <ProgressBar label="进度条" value={40} className="flex-1" /> },
];

/** 同一批内容放进每一种弹层，都不传管底色的参数。悬浮面板和托盘菜单直接摆着，另外两种点按钮打开 */
export function InPanelsMatrix() {
  return (
    <div className="flex flex-col gap-8">
      <Case label="对话框">
        <Dialogs />
      </Case>
      <Case label="浮层">
        <Popovers />
      </Case>
      <Cases>
        {CONTENTS.slice(0, 4).map(({ key, name, node }) => (
          <Case key={key} label={`悬浮面板，${name}`}>
            <FloatingPanel
              aria-label={name}
              header={
                <>
                  <span className="flex-1 text-ui-sm font-ui-semibold">{name}</span>
                  <Badge count={3} />
                  <FloatingPanelToggle />
                </>
              }
            >
              <div className="p-3 pt-1">{node}</div>
            </FloatingPanel>
          </Case>
        ))}
        {TRAY_HEADERS.map(({ name, node }) => (
          <Case key={name} label={`托盘菜单，上面放${name}`}>
            <TrayMenu header={node} autoFocus={false} onClose={nothing}>
              <MenuItem icon={FileText}>第一项</MenuItem>
              <MenuItem icon={Info}>第二项</MenuItem>
            </TrayMenu>
          </Case>
        ))}
      </Cases>
    </div>
  );
}
