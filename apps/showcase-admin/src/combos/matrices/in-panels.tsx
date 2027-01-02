import { Bell, ChevronDown, Ellipsis, Pencil } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Avatar } from "@ui/admin/avatar";
import { AvatarGroup } from "@ui/admin/avatar-group";
import { Badge } from "@ui/admin/badge";
import { Button } from "@ui/admin/button";
import { Checkbox } from "@ui/admin/checkbox";
import { DateField } from "@ui/admin/date-field";
import { DescriptionItem, DescriptionList } from "@ui/admin/description-list";
import { Dialog, DialogClose } from "@ui/admin/dialog";
import { Drawer } from "@ui/admin/drawer";
import {
  DropdownMenu,
  MenuCheck,
  MenuChoices,
  MenuDivider,
  MenuHeader,
  MenuItem,
  MenuSub,
} from "@ui/admin/dropdown-menu";
import { Field } from "@ui/admin/field";
import { FloatingPanel, FloatingPanelToggle } from "@ui/admin/floating-dock";
import { IconButton } from "@ui/admin/icon-button";
import { ListGroup, ListItem } from "@ui/admin/list-item";
import { Popover } from "@ui/admin/popover";
import { ProgressBar } from "@ui/admin/progress-bar";
import { SegmentedControl } from "@ui/admin/segmented-control";
import { SelectField } from "@ui/admin/select-field";
import { SkeletonBlock, SkeletonGroup } from "@ui/admin/skeleton";
import { Steps } from "@ui/admin/steps";
import { Switch } from "@ui/admin/switch";
import { Table } from "@ui/admin/table";
import { NumberCell } from "@ui/admin/table-cells";
import { Tabs } from "@ui/admin/tabs";
import { Tag } from "@ui/admin/tag";
import { TagInput } from "@ui/admin/tag-input";
import { TextField } from "@ui/admin/text-field";
import { Timeline, TimelineItem } from "@ui/admin/timeline";
import { Case, nothing } from "../matrix";

const OPTIONS = [
  { value: "a", label: "选项一" },
  { value: "b", label: "选项二" },
] as const;

/** 每种弹层里都放这一批 */
function Content() {
  const [tags, setTags] = useState(["标签一"]);
  const [picked, setPicked] = useState<"a" | "b">("a");
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Field label="文本框">
        <TextField placeholder="请输入" trailing="元" />
      </Field>
      <SelectField aria-label="选择框" options={OPTIONS} value={picked} onValueChange={setPicked} />
      <DateField aria-label="日期框" value={null} onValueChange={nothing} />
      <TagInput aria-label="标签输入" value={tags} onValueChange={setTags} />
      <SegmentedControl
        aria-label="分段控件"
        options={OPTIONS}
        value={picked}
        onValueChange={setPicked}
      />
      <Tabs
        label="标签页"
        items={[
          { value: "a", label: "第一页", badge: 3 },
          { value: "b", label: "第二页" },
        ]}
        value={picked}
        onValueChange={setPicked}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="secondary">
          次要
        </Button>
        <Button size="sm" variant="outline">
          描边
        </Button>
        <IconButton size="sm" icon={Bell} label="图标按钮" badge={<Badge count={3} />} />
        <Tag>标签</Tag>
        <Tag variant="outline">描边</Tag>
        <Checkbox checked onCheckedChange={nothing}>
          复选
        </Checkbox>
        <AvatarGroup>
          <Avatar name="一" />
          <Avatar name="二" />
        </AvatarGroup>
        <Avatar name="头像" badge={<Badge />} badgePosition="bottom" />
      </div>
      <ListGroup label="列表">
        <ListItem icon={Bell} title="第一行" trailing="昨天" onClick={nothing} />
        <ListItem icon={Bell} title="第二行" selected onClick={nothing} />
      </ListGroup>
      <Steps items={[{ title: "做完的" }, { title: "正在做" }]} current={1} variant="vertical" />
      <Timeline>
        <TimelineItem variant="solid">
          <p className="text-ui-md/6">现在这一步</p>
        </TimelineItem>
        <TimelineItem>
          <p className="text-ui-md/6">上一步</p>
        </TimelineItem>
      </Timeline>
      <DescriptionList columns={1}>
        <DescriptionItem label="描述列表">内容</DescriptionItem>
      </DescriptionList>
      <Table
        variant="outline"
        label="表格"
        columns={[
          { key: "name", title: "名称", width: 110, pin: "left", render: ({ name }) => name },
          { key: "note", title: "备注", width: 180, render: () => "能横着滚" },
          {
            key: "amount",
            title: "数量",
            width: 100,
            align: "right",
            render: () => <NumberCell>1,284</NumberCell>,
          },
        ]}
        rows={[{ name: "第一行" }, { name: "第二行" }]}
        rowKey={({ name }) => name}
      />
      <ProgressBar value={64} label="进度条" />
      <SkeletonGroup className="flex flex-col gap-2">
        <SkeletonBlock className="h-4 w-full" />
        <SkeletonBlock className="h-4 w-2/3" />
      </SkeletonGroup>
    </div>
  );
}

/** 菜单里只放菜单项，所以换的是菜单项的前后 */
function Menu({ trigger }: { trigger: ReactNode }) {
  const [picked, setPicked] = useState<"a" | "b">("a");
  const [on, setOn] = useState(true);
  return (
    <DropdownMenu
      width="lg"
      trigger={
        <Button variant="outline" trailingIcon={ChevronDown}>
          {trigger}
        </Button>
      }
    >
      <MenuHeader>
        <span className="flex items-center gap-2 text-ui-md">
          <Avatar name="头像" badge={<Badge />} badgePosition="bottom" />
          最上面的一块
        </span>
      </MenuHeader>
      <MenuDivider />
      <MenuItem icon={Pencil} shortcut="mod+d">
        图标和快捷键
      </MenuItem>
      <MenuItem icon={Bell} trailing={<Badge count={12} />}>
        后面放徽标
      </MenuItem>
      <MenuItem icon={Bell} trailing={<Tag size="sm">标签</Tag>}>
        后面放标签
      </MenuItem>
      <MenuItem icon={Bell} trailing="浅色">
        后面放字
      </MenuItem>
      <MenuItem icon={Bell} trailing={<Badge count={12} />} disabled>
        禁用的
      </MenuItem>
      <MenuItem icon={Bell} trailing={<Tag size="sm">标签</Tag>}>
        字很长很长很长很长很长很长很长很长很长很长
      </MenuItem>
      <MenuSub icon={Bell} label="下一级" trailing="现在的">
        <MenuItem>第一项</MenuItem>
      </MenuSub>
      <MenuDivider />
      <MenuChoices title="选一项" options={OPTIONS} value={picked} onValueChange={setPicked} />
      <MenuDivider />
      <MenuCheck checked={on} onCheckedChange={setOn}>
        能勾选的
      </MenuCheck>
      <MenuItem icon={Bell} danger>
        删除
      </MenuItem>
    </DropdownMenu>
  );
}

const actions = (
  <>
    <DialogClose>取消</DialogClose>
    <Button>主要</Button>
  </>
);
const beside = {
  badge: (
    <Tag size="sm" tone="success">
      标签
    </Tag>
  ),
  trailing: <IconButton size="sm" icon={Ellipsis} label="更多" />,
};

/** 同一批内容放进每一种弹层：自己跟着换颜色，不用一处处传 */
export function InPanelsMatrix() {
  const [open, setOpen] = useState<"dialog" | "drawer" | null>(null);
  const change = (name: "dialog" | "drawer") => (next: boolean) => setOpen(next ? name : null);
  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => setOpen("dialog")}>
          对话框
        </Button>
        <Button variant="outline" onClick={() => setOpen("drawer")}>
          抽屉
        </Button>
        <Popover
          trigger={<Button variant="outline">气泡</Button>}
          title="气泡"
          footer={<Switch aria-label="开关" checked onCheckedChange={nothing} />}
        >
          <Content />
        </Popover>
        <Menu trigger="菜单" />
      </div>
      <Case label="浮动面板">
        <FloatingPanel
          aria-label="浮动面板"
          className="w-full max-w-100"
          header={
            <>
              <p className="min-w-0 flex-1 font-ui-semibold text-ui-text-primary">浮动面板</p>
              <Badge count={3} />
              <FloatingPanelToggle />
            </>
          }
        >
          <div className="border-t border-ui-border-default p-4">
            <Content />
          </div>
        </FloatingPanel>
      </Case>
      <Dialog
        open={open === "dialog"}
        onOpenChange={change("dialog")}
        title="对话框"
        actions={actions}
        {...beside}
      >
        <Content />
      </Dialog>
      <Drawer
        open={open === "drawer"}
        onOpenChange={change("drawer")}
        title="抽屉"
        actions={actions}
        {...beside}
      >
        <Content />
      </Drawer>
    </>
  );
}
