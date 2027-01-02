import { Ellipsis, Inbox } from "lucide-react";
import type { ReactNode } from "react";
import { Avatar } from "@ui/web/avatar";
import { AvatarGroup } from "@ui/web/avatar-group";
import { Badge } from "@ui/web/badge";
import { Button } from "@ui/web/button";
import { Card } from "@ui/web/card";
import { CompareTable } from "@ui/web/compare-table";
import { IconButton } from "@ui/web/icon-button";
import { Link } from "@ui/web/link";
import { ListRow } from "@ui/web/list-row";
import { ProgressBar } from "@ui/web/progress-bar";
import { Spinner } from "@ui/web/spinner";
import { StatusIcon } from "@ui/web/status-icon";
import { Switch } from "@ui/web/switch";
import { Table } from "@ui/web/table";
import { Tag } from "@ui/web/tag";
import { Case, NOWHERE } from "../matrix";

const note = "text-ui-md text-ui-text-secondary";

/** 格子里放的，一行一种 */
const CELLS: { name: string; node: ReactNode }[] = [
  { name: "文字", node: "文字" },
  { name: "很长的文字", node: "文字很长很长很长很长很长很长很长很长很长很长" },
  { name: "没有空格的", node: "averyveryveryverylongword" },
  {
    name: "两行字",
    node: (
      <span className="flex flex-col">
        1,280
        <span className={note}>说明文字</span>
      </span>
    ),
  },
  { name: "标签", node: <Tag tone="success">标签</Tag> },
  { name: "徽标", node: <Badge count={3} /> },
  { name: "状态图标", node: <StatusIcon tone="warning" /> },
  { name: "转圈", node: <Spinner /> },
  { name: "链接", node: <Link href={NOWHERE}>链接</Link> },
  {
    name: "按钮",
    node: (
      <Button size="md" variant="secondary">
        按钮
      </Button>
    ),
  },
  {
    name: "图标按钮",
    node: <IconButton icon={<Inbox />} label="3 条没看" badge={<Badge count={3} />} />,
  },
  { name: "开关", node: <Switch aria-label="开关" defaultChecked /> },
  { name: "进度条", node: <ProgressBar label="进度条" value={40} className="w-full" /> },
  {
    name: "头像组",
    node: (
      <AvatarGroup max={2} total={12}>
        <Avatar name="甲" size="sm" />
        <Avatar name="乙" size="sm" />
      </AvatarGroup>
    ),
  },
  { name: "没有内容", node: null },
];

/** 对比表一格的两种写法：有和没有写真假，其余写内容 */
const rows = (columns: readonly string[]) => [
  {
    title: "有和没有",
    values: Object.fromEntries(columns.map((value, index) => [value, index % 2 === 0])),
  },
  ...CELLS.map(({ name, node }) => ({
    title: name,
    values: Object.fromEntries(columns.map((value) => [value, node])),
  })),
];

const COLUMNS = [
  { value: "plain", title: "只有标题" },
  {
    value: "marked",
    title: (
      <span className="inline-flex items-center gap-2">
        标题 <Tag tone="brand">标签</Tag>
      </span>
    ),
    description: "说明文字",
    action: (
      <Button size="md" className="w-full">
        主要
      </Button>
    ),
    highlighted: true,
  },
  {
    value: "long",
    title: "标题很长很长很长很长很长很长",
    description: "说明也很长很长很长很长很长很长",
    action: (
      <Button size="md" variant="secondary" className="w-full">
        次要
      </Button>
    ),
  },
  {
    value: "link",
    title: "第四列",
    description: "说明文字",
    action: (
      <Link href={NOWHERE} variant="arrow">
        链接
      </Link>
    ),
  },
];

/** 表格：第一列放带头像的一行，最后一列放操作，中间一格一种。平时靠上对齐，一行里有头像的改成居中 */
const Cells = () => (
  <Table
    label="表格"
    classNames={{ cell: "ui-tablet:align-middle" }}
    columns={[
      { title: "第一列", width: 2 },
      { title: "放的东西", width: 2 },
      { title: "靠右", align: "end", width: 2 },
      { title: "操作" },
    ]}
    rows={CELLS.map(({ name, node }) => [
      <ListRow key="name" leading={<Avatar name={name} size="sm" />}>
        <span className="font-ui-medium">{name}</span>
      </ListRow>,
      node,
      node,
      <IconButton key="more" size="sm" icon={<Ellipsis />} label="更多" />,
    ])}
  />
);

/** 对比表的表头放标题、标签、说明、按钮，格子里一行放一种；两列、四列各看一遍。普通的表格也放同一批 */
export function InTablesMatrix() {
  const two = COLUMNS.slice(0, 2);
  return (
    <div className="flex flex-col gap-10">
      <Case label="对比表，四列">
        <CompareTable
          label="四列的对比表"
          columns={COLUMNS}
          groups={[
            { title: "一组的名字", rows: rows(COLUMNS.map(({ value }) => value)) },
            {
              title: (
                <span className="flex items-center gap-2">
                  名字后面放标签 <Tag>标签</Tag>
                </span>
              ),
              rows: [{ title: "行名很长很长很长很长很长很长很长很长很长很长", values: {} }],
            },
          ]}
        />
      </Case>
      <Case label="对比表，两列">
        <CompareTable
          label="两列的对比表"
          columns={two}
          groups={[{ rows: rows(two.map(({ value }) => value)).slice(0, 4) }]}
        />
      </Case>
      <Case label="表格">
        <Cells />
      </Case>
      <Case label="表格，放在卡片里">
        <Card>
          <Cells />
        </Card>
      </Case>
    </div>
  );
}
