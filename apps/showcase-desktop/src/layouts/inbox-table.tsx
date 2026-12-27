import { Ellipsis, FileText, Image, Presentation, Sheet } from "lucide-react";
import type { ReactNode } from "react";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { NameCell, PersonCell, Table, type TableColumn } from "@/components/ui/table";
import { Tag } from "@/components/ui/tag";
import {
  type DocumentItem,
  type DocumentSort,
  firstDirection,
  modifiedText,
  type SortKey,
  STATUS_TONES,
} from "./documents";
import { fileSize } from "./file-size";
import type { InboxState } from "./use-inbox";

const ICONS = { text: FileText, sheet: Sheet, image: Image, slides: Presentation };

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

export type InboxTableProps = {
  inbox: InboxState;
  now: string;
  loading?: boolean;
  empty?: ReactNode;
  onOpen: (item: DocumentItem) => void;
  onRemove: (list: readonly DocumentItem[]) => void;
  /** 行尾“更多”里的菜单 */
  menu: (list: readonly DocumentItem[]) => ReactNode;
};

/** 收件箱的表格。选中、排序、改名的结果都在 useInbox 里 */
export function InboxTable({
  inbox,
  now,
  loading,
  empty,
  onOpen,
  onRemove,
  menu,
}: InboxTableProps) {
  const { rows, chosen, selected, setSelected, sort, setSort } = inbox;
  const find = (id: string) => rows.find((row) => row.id === id);
  return (
    <Table
      inset
      className="min-h-0 flex-1"
      label="收件箱"
      columns={columnsAt(now)}
      rows={rows}
      rowKey={keyOf}
      rowLabel={labelOf}
      loading={loading}
      empty={empty}
      sort={sort}
      onSortChange={(next) => setSort(next as DocumentSort)}
      selected={selected}
      onSelectedChange={setSelected}
      hidden={inbox.isHidden}
      onOpen={(id) => {
        const item = find(id);
        if (item) onOpen(item);
      }}
      onDelete={() => onRemove(chosen)}
      onRename={inbox.rename}
      renaming={inbox.renaming}
      onRenamingChange={inbox.setRenaming}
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
