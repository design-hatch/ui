import { Ellipsis, Inbox } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Avatar } from "@ui/admin/avatar";
import { AvatarGroup } from "@ui/admin/avatar-group";
import { Badge } from "@ui/admin/badge";
import { BulkActionBar } from "@ui/admin/bulk-action-bar";
import { Button } from "@ui/admin/button";
import { Card } from "@ui/admin/card";
import { Checkbox } from "@ui/admin/checkbox";
import { DateField } from "@ui/admin/date-field";
import { DescriptionItem, DescriptionList } from "@ui/admin/description-list";
import { DropdownMenu, MenuItem } from "@ui/admin/dropdown-menu";
import { IconButton } from "@ui/admin/icon-button";
import { Link } from "@ui/admin/link";
import { NumberField } from "@ui/admin/number-field";
import { Pagination } from "@ui/admin/pagination";
import { ProgressBar } from "@ui/admin/progress-bar";
import { SelectField } from "@ui/admin/select-field";
import { Sparkline } from "@ui/admin/sparkline";
import { StatusDot } from "@ui/admin/status-dot";
import { Switch } from "@ui/admin/switch";
import { ColumnMenuButton, Table, type TableColumn, TableFooter } from "@ui/admin/table";
import { ActionsCell, DateCell, EditCell, NameCell, NumberCell } from "@ui/admin/table-cells";
import { Tag } from "@ui/admin/tag";
import { TextField } from "@ui/admin/text-field";
import { Axis, Case, nothing } from "../matrix";

const DENSITIES = [
  { value: "sm", label: "小" },
  { value: "md", label: "中" },
  { value: "lg", label: "大" },
] as const;
type Density = (typeof DENSITIES)[number]["value"];

const VARIANTS = [
  { value: "outline", label: "线框" },
  { value: "full", label: "通栏" },
  { value: "plain", label: "卡片里" },
] as const;
type Variant = (typeof VARIANTS)[number]["value"];

const OPTIONS = [
  { value: "a", label: "选项一" },
  { value: "b", label: "选项二" },
] as const;

/** 一行一种状态 */
type Line = { key: string; name: string; state?: "current" | "disabled" | "error" };
const LINES: readonly Line[] = [
  { key: "plain", name: "平时" },
  { key: "selected", name: "勾选的" },
  { key: "current", name: "正在看的", state: "current" },
  { key: "error", name: "出错的", state: "error" },
  { key: "disabled", name: "禁用的", state: "disabled" },
  { key: "open", name: "展开的" },
  { key: "long", name: "名称很长很长很长很长很长很长很长很长很长很长" },
];

const column = (
  key: string,
  title: string,
  width: number,
  node: ReactNode,
  rest?: Partial<TableColumn<Line>>,
): TableColumn<Line> => ({ key, title, width, render: () => node, ...rest });

/** 一列一种东西 */
const COLUMNS: readonly TableColumn<Line>[] = [
  {
    key: "name",
    title: "名称",
    width: 200,
    pin: "left",
    summary: "合计",
    render: ({ name }) => <NameCell>{name}</NameCell>,
  },
  column(
    "person",
    "头像、说明",
    160,
    <NameCell leading={<Avatar size="sm" name="头像" />} description="一句说明">
      两行字
    </NameCell>,
  ),
  column("badged", "带角标的头像", 128, <Avatar size="sm" name="头像" badge={<Badge />} />),
  column(
    "group",
    "头像组",
    140,
    <AvatarGroup max={2}>
      <Avatar name="一" />
      <Avatar name="二" />
      <Avatar name="三" />
    </AvatarGroup>,
  ),
  column("text", "没写颜色的字", 120, "文字"),
  column("empty", "没有值", 88, null),
  column("number", "数字", 120, <NumberCell>12,800.00</NumberCell>, {
    align: "right",
    sortable: true,
    summary: <NumberCell>89,600.00</NumberCell>,
  }),
  column("date", "日期", 168, <DateCell>2026-12-26 14:30</DateCell>, { sortable: true }),
  column("tag", "标签", 88, <Tag size="sm">标签</Tag>, { filtered: true }),
  column(
    "outline",
    "描边标签",
    112,
    <Tag size="sm" variant="outline" tone="success">
      描边
    </Tag>,
    {
      menu: (
        <DropdownMenu align="end" trigger={<ColumnMenuButton title="描边标签" />}>
          <MenuItem>操作</MenuItem>
        </DropdownMenu>
      ),
    },
  ),
  column("status", "状态点", 104, <StatusDot tone="success">已启用</StatusDot>, {
    help: "解释这一列",
  }),
  column("badge", "徽标", 88, <Badge count={12} tone="neutral" />),
  column("link", "链接", 88, <Link onClick={nothing}>链接</Link>),
  column("icon", "图标", 72, <Inbox size={16} />),
  column(
    "switch",
    "开关",
    80,
    <Switch size="sm" aria-label="开关" checked onCheckedChange={nothing} />,
  ),
  column("check", "勾选", 72, <Checkbox aria-label="勾选" checked onCheckedChange={nothing} />, {
    align: "center",
  }),
  column("progress", "进度条", 140, <ProgressBar hideLabel value={64} label="进度" />),
  column("trend", "折线", 120, <Sparkline points={[3, 5, 4, 7, 6, 9]} />),
  column(
    "button",
    "按钮",
    100,
    <Button size="sm" variant="outline">
      按钮
    </Button>,
  ),
  column("edit", "点了能改", 128, <EditCell value="12800" label="点了能改" onSave={nothing} />),
  column(
    "actions",
    "操作",
    140,
    <ActionsCell>
      <Button size="sm" variant="ghost">
        编辑
      </Button>
      <DropdownMenu align="end" trigger={<IconButton size="sm" icon={Ellipsis} label="更多" />}>
        <MenuItem>操作</MenuItem>
      </DropdownMenu>
    </ActionsCell>,
    { pin: "right" },
  ),
];

/** 能勾选、能展开，左右各固定一列，往右滚着看 */
function States({ density, variant }: { density: Density; variant: Variant }) {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set(["selected"]));
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set(["open"]));
  return (
    <Table
      label="一列一种东西"
      variant={variant}
      density={density}
      columns={COLUMNS}
      rows={LINES}
      rowKey={({ key }) => key}
      rowState={({ state }) => state ?? "default"}
      sort={{ key: "number", direction: "desc" }}
      onSortChange={nothing}
      selection={{ selected, onChange: setSelected, rowLabel: ({ name }) => name }}
      expansion={{
        expanded,
        onChange: setExpanded,
        rowLabel: ({ name }) => name,
        canExpand: ({ key }) => key !== "disabled",
        render: () => (
          <DescriptionList columns="auto">
            <DescriptionItem label="标签">
              <Tag variant="outline">描边</Tag>
            </DescriptionItem>
            <DescriptionItem label="头像">
              <Avatar name="头像" badge={<Badge />} />
            </DescriptionItem>
            <DescriptionItem label="输入框">
              <TextField aria-label="输入框" placeholder="请输入" className="w-40" />
            </DescriptionItem>
          </DescriptionList>
        ),
      }}
    />
  );
}

/** 整行在改：每种输入框放进格子 */
const EDITING: readonly TableColumn<Line>[] = [
  {
    key: "name",
    title: "文本框",
    minWidth: 160,
    render: ({ name }) => <NameCell>{name}</NameCell>,
    edit: ({ name }) => <TextField size="sm" aria-label="文本框" defaultValue={name} />,
  },
  column("select", "选择框", 140, "选项一", {
    edit: () => (
      <SelectField
        size="sm"
        aria-label="选择框"
        options={OPTIONS}
        value="a"
        onValueChange={nothing}
      />
    ),
  }),
  column("error", "出错的", 140, "文字", {
    edit: () => <TextField size="sm" error aria-label="出错的" defaultValue="文字" />,
  }),
  column("trailing", "带单位", 140, <NumberCell>12</NumberCell>, {
    align: "right",
    edit: () => <TextField size="sm" aria-label="带单位" trailing="元" defaultValue="12" />,
  }),
  column("number", "数字框", 140, <NumberCell>12</NumberCell>, {
    align: "right",
    edit: () => <NumberField aria-label="数字框" value={12} onValueChange={nothing} />,
  }),
  column("date", "日期框", 176, <DateCell>2026-12-26</DateCell>, {
    edit: () => <DateField aria-label="日期框" value="2026-12-26" onValueChange={nothing} />,
  }),
  column(
    "actions",
    "操作",
    128,
    <ActionsCell>
      <Button size="sm" variant="ghost">
        编辑
      </Button>
    </ActionsCell>,
    {
      edit: () => (
        <ActionsCell>
          <Button size="sm">保存</Button>
          <Button size="sm" variant="ghost">
            取消
          </Button>
        </ActionsCell>
      ),
    },
  ),
];

/**
 * 表格：一列放一种东西，一行是一种状态，看每种状态下格子里的东西对不对。
 * 再换行高，和通栏、线框、放在卡片里
 */
export function InTablesMatrix() {
  const [density, setDensity] = useState<Density>("md");
  const [variant, setVariant] = useState<Variant>("outline");
  const look = { density, variant, rowKey: ({ key }: Line) => key };
  const states = <States density={density} variant={variant} />;
  const editing = (
    <Table
      {...look}
      label="正在改"
      columns={EDITING}
      rows={LINES.slice(0, 3)}
      editing={{ key: "selected", onSave: nothing, onCancel: nothing }}
    />
  );
  const loading = (
    <Table {...look} loading label="正在读取" columns={EDITING} rows={LINES.slice(0, 3)} />
  );
  const wrap = (node: ReactNode) => (variant === "plain" ? <Card>{node}</Card> : node);
  return (
    <>
      <Axis label="行高" options={DENSITIES} value={density} onValueChange={setDensity} />
      <Axis label="样子" options={VARIANTS} value={variant} onValueChange={setVariant} />
      <Case label="一列一种东西，一行一种状态">{wrap(states)}</Case>
      <Case label="第二行正在改">{wrap(editing)}</Case>
      <Case label="正在读取">{wrap(loading)}</Case>
      <Case label="表格下面：分页和批量操作栏">
        <div className="flex flex-col pt-20">
          <TableFooter
            bulkActions={
              <BulkActionBar count={3} onClear={nothing}>
                <Button size="sm" variant="outline">
                  操作
                </Button>
              </BulkActionBar>
            }
          >
            <Pagination page={2} onPageChange={nothing} total={1284} pageSize={20} />
          </TableFooter>
        </div>
      </Case>
    </>
  );
}
