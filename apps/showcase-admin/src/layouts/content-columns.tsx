import { Ellipsis } from "lucide-react";
import type { ReactElement } from "react";
import { Button } from "@ui/admin/button";
import { DropdownMenu, MenuDivider, MenuItem } from "@ui/admin/dropdown-menu";
import { IconButton } from "@ui/admin/icon-button";
import { ProgressBar } from "@ui/admin/progress-bar";
import { StatusDot } from "@ui/admin/status-dot";
import type { TableColumn } from "@ui/admin/table";
import { ActionsCell, DateCell, NameCell, NumberCell } from "@ui/admin/table-cells";
import { Tag } from "@ui/admin/tag";
import { toast } from "@ui/admin/toast";
import { PersonCell } from "../components/person-cell";
import { type Content, formatAmount, STATUS_TONES } from "./content";

export type ContentActions = {
  /** 点名称，在抽屉里看。不传时名称只是文字 */
  onView?: (item: Content) => void;
  onEdit: (item: Content) => void;
  /** 启用和停用互换 */
  onToggle: (item: Content) => void;
  onDelete: (item: Content) => void;
};

type Columns = TableColumn<Content>[];

const count = (value: number) => value.toLocaleString("en-US");

const name =
  ({ onView }: ContentActions) =>
  (item: Content) => (
    // 关掉抽屉时按 data-content 找回这一条的名称
    <span data-content={item.id} className="block min-w-0">
      <NameCell
        render={
          onView && <button type="button" onClick={() => onView(item)} className="text-left" />
        }
      >
        {item.name}
      </NameCell>
    </span>
  );
const status = ({ status }: Content) => <StatusDot tone={STATUS_TONES[status]}>{status}</StatusDot>;
const owner = ({ owner }: Content) => <PersonCell name={owner} />;
const department = ({ department }: Content) => department;
const amount = ({ amount }: Content) => <NumberCell>{formatAmount(amount)}</NumberCell>;
const updated = ({ updated }: Content) => <DateCell>{updated}</DateCell>;
const rowActions = (actions: ContentActions) => (item: Content) => (
  <ActionsCell>
    {/* 关掉编辑抽屉时按 data-edit 找回这个按钮 */}
    <Button
      variant="ghost"
      size="sm"
      flush
      data-edit={item.id}
      onClick={() => actions.onEdit(item)}
    >
      编辑
    </Button>
    <Button variant="ghost" size="sm" flush onClick={() => actions.onToggle(item)}>
      {toggleLabel(item)}
    </Button>
    <ContentMenu
      item={item}
      onDelete={actions.onDelete}
      trigger={
        <IconButton icon={Ellipsis} label={`${item.name}的更多操作`} size="sm" tooltip={false} />
      }
    />
  </ActionsCell>
);

const toggleLabel = (item: Content) => (item.status === "停用" ? "启用" : "停用");

/** 平板上放不下、先不显示的列，在列设置里能打开 */
export const ON_TABLET = { basic: ["department", "amount"], wide: ["kind", "department"] };

/** 内容列表的几列。最后一列直接露出最常用的两个操作，其余收进更多 */
export const contentColumns = (actions: ContentActions): Columns => [
  // 1280 宽的屏上刚好放得下，不用横向滚动
  { key: "name", title: "名称", minWidth: 176, sortable: true, render: name(actions) },
  { key: "status", title: "状态", width: 104, render: status },
  { key: "owner", title: "负责人", width: 128, render: owner },
  { key: "department", title: "部门", width: 104, render: department },
  { key: "amount", title: "金额", width: 128, align: "right", sortable: true, render: amount },
  { key: "updated", title: "更新时间", width: 168, sortable: true, render: updated },
  { key: "actions", title: "操作", width: 172, render: rowActions(actions) },
];

/** 宽表：列多，名称和操作固定在两边。合计是筛出来的全部，不只是这一页 */
export const wideColumns = (
  actions: ContentActions,
  total: { quantity: number; amount: number },
  /** 平板上名称窄一些，中间多露出一点 */
  tablet = false,
): Columns => [
  {
    key: "name",
    title: "名称",
    width: tablet ? 192 : 232,
    pin: "left",
    sortable: true,
    render: name(actions),
    summary: "合计",
  },
  {
    key: "id",
    title: "编号",
    width: 88,
    sortable: true,
    render: ({ id }) => <NumberCell>{id}</NumberCell>,
  },
  { key: "status", title: "状态", width: 96, render: status },
  {
    key: "kind",
    title: "类型",
    width: 80,
    render: ({ kind }) => <Tag size="sm">{kind}</Tag>,
  },
  { key: "owner", title: "负责人", width: 112, render: owner },
  { key: "department", title: "部门", width: 88, render: department },
  {
    key: "quantity",
    title: "数量",
    width: 80,
    align: "right",
    sortable: true,
    render: ({ quantity }) => <NumberCell>{count(quantity)}</NumberCell>,
    summary: <NumberCell>{count(total.quantity)}</NumberCell>,
  },
  {
    key: "amount",
    title: "金额",
    width: 128,
    align: "right",
    sortable: true,
    render: amount,
    summary: <NumberCell>{formatAmount(total.amount)}</NumberCell>,
  },
  {
    key: "progress",
    title: "完成度",
    width: 148,
    sortable: true,
    render: ({ name, progress }) => (
      // 单元格里的内容默认只有自己那么宽，要撑满进度条才有长度
      <span className="flex w-full items-center gap-2">
        <ProgressBar
          hideLabel
          label={`${name}的完成度`}
          value={progress}
          className="min-w-0 flex-1"
        />
        <span className="shrink-0 font-ui-number text-ui-xs text-ui-text-secondary tabular-nums">
          {progress}%
        </span>
      </span>
    ),
  },
  {
    key: "created",
    title: "创建时间",
    width: 164,
    sortable: true,
    render: ({ created }) => <DateCell>{created}</DateCell>,
  },
  { key: "updated", title: "更新时间", width: 164, sortable: true, render: updated },
  {
    key: "remark",
    title: "备注",
    width: 200,
    render: ({ remark }) =>
      remark ? (
        <span title={remark} className="block truncate text-ui-text-secondary">
          {remark}
        </span>
      ) : null,
  },
  { key: "actions", title: "操作", width: 144, pin: "right", render: rowActions(actions) },
];

/** 一条内容的更多操作。卡片上没有地方露出编辑和停用，传进来就排在最前面 */
export const ContentMenu = ({
  item,
  trigger,
  onEdit,
  onToggle,
  onDelete,
}: {
  item: Content;
  trigger: ReactElement;
  onDelete: ContentActions["onDelete"];
} & Partial<Pick<ContentActions, "onEdit" | "onToggle">>) => (
  <DropdownMenu align="end" trigger={trigger}>
    {onEdit && <MenuItem onSelect={() => onEdit(item)}>编辑</MenuItem>}
    {onToggle && <MenuItem onSelect={() => onToggle(item)}>{toggleLabel(item)}</MenuItem>}
    <MenuItem onSelect={() => toast.text("这里还没做")}>复制</MenuItem>
    <MenuItem onSelect={() => toast.text("这里还没做")}>移动到</MenuItem>
    <MenuDivider />
    <MenuItem danger onSelect={() => onDelete(item)}>
      删除
    </MenuItem>
  </DropdownMenu>
);
