import { Ellipsis } from "lucide-react";
import type { ReactNode } from "react";
import { DropdownMenu } from "@ui/desktop/dropdown-menu";
import { IconButton } from "@ui/desktop/icon-button";
import { NameCell, Table, type TableColumn, type TableProps } from "@ui/desktop/table";
import { Tag } from "@ui/desktop/tag";
import { PersonCell } from "../components/person-cell";
import {
  type DocumentItem,
  type DocumentSort,
  firstDirection,
  modifiedText,
  type SortKey,
  STATUS_TONES,
} from "./documents";
import { fileSize } from "./file-size";
import { ICONS, type InboxViewProps, listProps } from "./inbox-list";

const columnsAt = (now: string): (TableColumn<DocumentItem> & { key: SortKey })[] => [
  {
    key: "name",
    title: "名称",
    sortable: true,
    render: ({ name, kind }) => <NameCell icon={ICONS[kind]}>{name}</NameCell>,
  },
  {
    key: "status",
    title: "状态",
    width: 112,
    sortable: true,
    render: ({ status }) => <Tag tone={STATUS_TONES[status]}>{status}</Tag>,
  },
  {
    key: "owner",
    title: "负责人",
    width: 128,
    sortable: true,
    minor: true,
    render: ({ owner }) => <PersonCell name={owner} />,
  },
  {
    key: "modified",
    title: "修改时间",
    width: 144,
    sortable: true,
    sortFirst: firstDirection("modified"),
    numeric: true,
    render: ({ modified }) => modifiedText(modified, now),
  },
  {
    key: "size",
    title: "大小",
    width: 96,
    align: "right",
    sortable: true,
    sortFirst: firstDirection("size"),
    numeric: true,
    minor: true,
    render: ({ size }) => fileSize(size),
  },
];

const keyOf = ({ id }: DocumentItem) => id;
const labelOf = ({ name }: DocumentItem) => name;

export type InboxTableProps = InboxViewProps &
  Pick<TableProps<DocumentItem>, "widths" | "onWidthsChange"> & {
    now: string;
    loading?: boolean;
    /** 不能选、不能打开的，返回原因 */
    lockedReason: (item: DocumentItem) => string | false;
    /** 行尾“更多”里的菜单 */
    menu: (list: readonly DocumentItem[]) => ReactNode;
  };

/** 收件箱的表格。选中、排序、改名的结果都在 useInbox 里 */
export function InboxTable({
  now,
  loading,
  lockedReason,
  menu,
  widths,
  onWidthsChange,
  ...view
}: InboxTableProps) {
  const { rows, chosen, selected, sort, setSort } = view.inbox;
  return (
    <Table
      {...listProps(view)}
      padded
      className="min-h-0 flex-1"
      columns={columnsAt(now)}
      widths={widths}
      onWidthsChange={onWidthsChange}
      rows={rows}
      rowKey={keyOf}
      rowLabel={labelOf}
      rowDisabled={lockedReason}
      loading={loading}
      sort={sort}
      onSortChange={(next) => setSort(next as DocumentSort)}
      actions={(row) => (
        <DropdownMenu
          align="end"
          trigger={<IconButton icon={Ellipsis} size="sm" label={`“${row.name}”的更多操作`} />}
        >
          {menu(selected.has(row.id) ? chosen : [row])}
        </DropdownMenu>
      )}
    />
  );
}
