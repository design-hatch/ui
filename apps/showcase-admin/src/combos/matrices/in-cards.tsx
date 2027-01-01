import { Ellipsis } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Avatar } from "@ui/admin/avatar";
import { AvatarGroup } from "@ui/admin/avatar-group";
import { Badge } from "@ui/admin/badge";
import { Button } from "@ui/admin/button";
import { Card } from "@ui/admin/card";
import { Checkbox } from "@ui/admin/checkbox";
import { DescriptionItem, DescriptionList } from "@ui/admin/description-list";
import { DropdownMenu, MenuItem } from "@ui/admin/dropdown-menu";
import { Field } from "@ui/admin/field";
import { IconButton } from "@ui/admin/icon-button";
import { ListGroup, ListItem } from "@ui/admin/list-item";
import { ProgressBar } from "@ui/admin/progress-bar";
import { SegmentedControl } from "@ui/admin/segmented-control";
import { SelectField } from "@ui/admin/select-field";
import { Sparkline } from "@ui/admin/sparkline";
import { Stat } from "@ui/admin/stat";
import { StatusDot } from "@ui/admin/status-dot";
import { Switch } from "@ui/admin/switch";
import { Table } from "@ui/admin/table";
import { NumberCell } from "@ui/admin/table-cells";
import { Tabs } from "@ui/admin/tabs";
import { Tag } from "@ui/admin/tag";
import { TextField } from "@ui/admin/text-field";
import { Timeline, TimelineItem } from "@ui/admin/timeline";
import lawn from "../../assets/photos/autumn-lawn.jpg";
import { Axis, Case, nothing } from "../matrix";

const STATES = [
  { value: "still", label: "面板" },
  { value: "live", label: "能点" },
  { value: "selected", label: "选中" },
  { value: "disabled", label: "禁用" },
] as const;
type State = (typeof STATES)[number]["value"];

const OPTIONS = [
  { value: "a", label: "选项一" },
  { value: "b", label: "选项二" },
] as const;

const cover = <img src={lawn} alt="" className="h-28 w-full object-cover" />;
const text = <p className="text-ui-md">内容没有另外写颜色，跟着卡片走。</p>;
const more = (
  <DropdownMenu align="end" trigger={<IconButton size="sm" icon={Ellipsis} label="更多" />}>
    <MenuItem>操作</MenuItem>
  </DropdownMenu>
);
const footer = (
  <>
    <Button variant="outline">取消</Button>
    <Button>保存</Button>
  </>
);

const grid = "grid items-start gap-4 md:grid-cols-2 xl:grid-cols-4";

/** 几个位置各放各不放 */
function Slots({ state }: { state: State }) {
  const box = {
    selected: state === "still" ? undefined : state === "selected",
    disabled: state === "disabled",
    onClick: state === "live" || state === "selected" ? nothing : undefined,
  };
  return (
    <div className={grid}>
      <Case label="只有内容">
        <Card {...box}>{text}</Card>
      </Case>
      <Case label="标题">
        <Card {...box} title="标题">
          {text}
        </Card>
      </Case>
      <Case label="标题、标签、小字、操作">
        <Card
          {...box}
          title="标题"
          badge={<Tag tone="success">标签</Tag>}
          description="近 7 天"
          actions={more}
        >
          {text}
        </Card>
      </Case>
      <Case label="标题很长">
        <Card
          {...box}
          title="标题很长很长很长很长很长很长很长很长"
          badge={<Badge count={12} tone="neutral" />}
          actions={
            <Button size="sm" variant="ghost">
              查看全部
            </Button>
          }
        >
          {text}
        </Card>
      </Case>
      <Case label="上面放图，没有标题，操作浮着">
        <Card
          {...box}
          header={cover}
          actions={<IconButton size="sm" icon={Ellipsis} label="更多" />}
        >
          {text}
        </Card>
      </Case>
      <Case label="上面放图，下面放按钮">
        <Card {...box} header={cover} title="标题" footer={footer}>
          {text}
        </Card>
      </Case>
      <Case label="操作里放开关">
        <Card
          {...box}
          title="标题"
          actions={<Switch aria-label="开关" checked onCheckedChange={nothing} />}
        >
          {text}
        </Card>
      </Case>
      <Case label="操作里放勾选，只有标题">
        <Card
          {...box}
          title="标题"
          actions={<Checkbox aria-label="勾选" checked onCheckedChange={nothing} />}
        />
      </Case>
    </div>
  );
}

const ROWS = [
  { id: "1", name: "第一行", amount: "1,284" },
  { id: "2", name: "第二行", amount: "486" },
];

/** 内容里放的东西 */
const CONTENTS: { name: string; content: ReactNode; flat?: boolean }[] = [
  {
    name: "表单项",
    content: (
      <>
        <Field label="文本框" description="一句说明">
          <TextField placeholder="请输入" />
        </Field>
        <Field label="选择框" error="还没有选">
          <SelectField options={OPTIONS} value={null} onValueChange={nothing} />
        </Field>
      </>
    ),
  },
  {
    name: "列表",
    flat: true,
    content: (
      <ListGroup label="列表">
        <ListItem title="第一行" description="说明" trailing="昨天" onClick={nothing} />
        <ListItem title="第二行" description="说明" selected onClick={nothing} />
      </ListGroup>
    ),
  },
  {
    name: "表格",
    content: (
      <Table
        variant="plain"
        label="表格"
        columns={[
          { key: "name", title: "名称", minWidth: 100, render: ({ name }) => name },
          {
            key: "amount",
            title: "数量",
            width: 88,
            align: "right",
            render: ({ amount }) => <NumberCell>{amount}</NumberCell>,
          },
        ]}
        rows={ROWS}
        rowKey={({ id }) => id}
      />
    ),
  },
  {
    name: "描述列表",
    content: (
      <DescriptionList columns={1}>
        <DescriptionItem label="状态">
          <StatusDot tone="success">已启用</StatusDot>
        </DescriptionItem>
        <DescriptionItem label="成员">
          <AvatarGroup>
            <Avatar name="一" />
            <Avatar name="二" />
            <Avatar name="三" />
          </AvatarGroup>
        </DescriptionItem>
      </DescriptionList>
    ),
  },
  {
    name: "标签页和分段控件",
    content: (
      <>
        <Tabs
          label="标签页"
          items={[
            { value: "a", label: "第一页", badge: 3 },
            { value: "b", label: "第二页" },
          ]}
          value="a"
          onValueChange={nothing}
        />
        <SegmentedControl
          aria-label="分段控件"
          options={OPTIONS}
          value="a"
          onValueChange={nothing}
        />
      </>
    ),
  },
  {
    name: "数字",
    content: (
      <Stat
        label="统计数字"
        value="9,860"
        unit="次"
        trailing={<Sparkline points={[3, 5, 4, 7, 6, 9]} />}
        footer="比上月多 1,088 次"
      />
    ),
  },
  {
    name: "时间线",
    content: (
      <Timeline>
        <TimelineItem variant="solid">
          <p className="text-ui-md/6">现在这一步</p>
        </TimelineItem>
        <TimelineItem>
          <p className="text-ui-md/6">上一步</p>
        </TimelineItem>
      </Timeline>
    ),
  },
  { name: "进度条", content: <ProgressBar value={64} label="正在处理" /> },
];

/**
 * 卡片：上面、标题后面、标题右边、底部各放各不放，内容里再一样样换。
 * 整张能点时，里面的按钮各点各的；整张禁用时，里面的控件也不能点
 */
export function InCardsMatrix() {
  const [state, setState] = useState<State>("still");
  return (
    <>
      <Axis label="状态" options={STATES} value={state} onValueChange={setState} />
      <Slots state={state} />
      <div className={grid}>
        {CONTENTS.map(({ name, content, flat }) => (
          <Case key={name} label={`内容是${name}`}>
            <Card
              title="标题"
              disabled={state === "disabled"}
              classNames={{ content: flat ? "px-2 pb-2" : undefined }}
            >
              {content}
            </Card>
          </Case>
        ))}
      </div>
    </>
  );
}
