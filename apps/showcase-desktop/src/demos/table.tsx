import { Copy, Ellipsis, FileText, FolderOpen, Image, Sheet, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { ContextMenu } from "@/components/ui/context-menu";
import { DropdownMenu, MenuDivider, MenuItem } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import {
  NameCell,
  PersonCell,
  Table,
  type TableColumn,
  type TableSort,
} from "@/components/ui/table";
import { Tag } from "@/components/ui/tag";
import { Row } from "../row";
import { type InboxFile, inboxFiles, inboxFileSize, inboxManyFiles } from "../samples/inbox-files";

const TABLE_ICONS = { doc: FileText, sheet: Sheet, image: Image };

const TABLE_COLUMNS: readonly TableColumn<InboxFile>[] = [
  {
    key: "name",
    title: "名称",
    sortable: true,
    render: ({ name, kind }) => <NameCell icon={TABLE_ICONS[kind]}>{name}</NameCell>,
  },
  {
    key: "state",
    title: "状态",
    width: 112,
    render: ({ state, tone }) => <Tag tone={tone}>{state}</Tag>,
  },
  {
    key: "owner",
    title: "负责人",
    width: 128,
    minor: true,
    render: ({ owner }) => owner && <PersonCell name={owner} />,
  },
  {
    key: "time",
    title: "修改时间",
    width: 144,
    numeric: true,
    sortable: true,
    sortFirst: "desc",
    render: ({ time }) => time,
  },
  {
    key: "size",
    title: "大小",
    width: 96,
    align: "right",
    numeric: true,
    sortable: true,
    sortFirst: "desc",
    minor: true,
    render: ({ size }) => inboxFileSize(size),
  },
];

const tableKey = ({ id }: InboxFile) => id;
const tableLabel = ({ name }: InboxFile) => name;
const tableCard = "w-full overflow-hidden rounded-ui-xl bg-ui-bg-surface";

const tableSorted = (rows: readonly InboxFile[], { key, direction }: TableSort) => {
  const by = (a: InboxFile, b: InboxFile) =>
    key === "size"
      ? a.size - b.size
      : key === "time"
        ? a.time.localeCompare(b.time)
        : a.name.localeCompare(b.name, "zh-Hans-CN", { numeric: true });
  return rows.toSorted((a, b) => (direction === "asc" ? by(a, b) : by(b, a)));
};

const TableMenu = () => (
  <>
    <MenuItem icon={FolderOpen}>打开</MenuItem>
    <MenuItem icon={Copy}>创建副本</MenuItem>
    <MenuDivider />
    <MenuItem icon={Trash2} danger>
      删除
    </MenuItem>
  </>
);

const tableActions = ({ name }: InboxFile) => (
  <DropdownMenu
    align="end"
    width="sm"
    trigger={<IconButton icon={Ellipsis} label={`${name}的更多操作`} size="sm" tooltip={false} />}
  >
    <TableMenu />
  </DropdownMenu>
);

function TableLive({
  all,
  dense = false,
  rowDisabled,
}: {
  all: readonly InboxFile[];
  dense?: boolean;
  rowDisabled?: (row: InboxFile) => boolean | string;
}) {
  const [sort, setSort] = useState<TableSort>({ key: "time", direction: "desc" });
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set(["notes"]));
  const [last, setLast] = useState("");
  const [gone, setGone] = useState<ReadonlySet<string>>(new Set());
  const rows = useMemo(
    () => tableSorted(all, sort).filter(({ id }) => !gone.has(id)),
    [all, sort, gone],
  );
  return (
    <div className="w-full">
      <div className={tableCard}>
        <ContextMenu menu={<TableMenu />}>
          <Table
            inset
            label="文件"
            className={all.length > 10 ? "h-80" : undefined}
            density={dense ? "sm" : "md"}
            columns={TABLE_COLUMNS}
            rows={rows}
            rowKey={tableKey}
            rowLabel={tableLabel}
            rowDisabled={rowDisabled}
            sort={sort}
            onSortChange={setSort}
            selected={selected}
            onSelectedChange={setSelected}
            onOpen={(key) => setLast(`打开了${all.find(({ id }) => id === key)?.name ?? ""}`)}
            onDelete={(keys) => {
              setGone(new Set([...gone, ...keys]));
              setSelected(new Set());
              setLast(`删除了 ${keys.length} 个`);
            }}
            actions={tableActions}
          />
        </ContextMenu>
      </div>
      <p className="mt-2 text-ui-xs text-ui-text-secondary">
        选中 {selected.size} 个{last && `，${last}`}
      </p>
    </div>
  );
}

const tableMissing = ({ id }: InboxFile) =>
  (id === "notes" || id === "cover") && "还没下载，联网后才能打开";

function TableOffline() {
  const [offline, setOffline] = useState(true);
  return (
    <div className="w-full">
      <Button variant="secondary" className="mb-2" onClick={() => setOffline(!offline)}>
        {offline ? "联网" : "断网"}
      </Button>
      <TableLive all={inboxFiles} rowDisabled={offline ? tableMissing : undefined} />
    </div>
  );
}

const tableMany = inboxManyFiles(5000);

export function TableDemo() {
  const shared = {
    inset: true,
    label: "文件",
    columns: TABLE_COLUMNS,
    rowKey: tableKey,
    rowLabel: tableLabel,
    sort: { key: "time", direction: "desc" },
    onSortChange: () => {},
    selected: new Set<string>(),
    onSelectedChange: () => {},
  } as const;
  return (
    <>
      <Row label="有数据">
        <TableLive all={inboxFiles} />
      </Row>
      <Row label="加载中">
        <div className={tableCard}>
          <Table {...shared} rows={[]} loading />
        </div>
      </Row>
      <Row label="没有数据">
        <div className={tableCard}>
          <Table {...shared} rows={[]} />
        </div>
      </Row>
      <Row label="不能选">
        <div className={tableCard}>
          <Table
            inset
            label="文件"
            columns={TABLE_COLUMNS}
            rows={inboxFiles.slice(0, 3)}
            rowKey={tableKey}
            rowLabel={tableLabel}
          />
        </div>
      </Row>
      <Row label="离线，有没下载的">
        <TableOffline />
      </Row>
      <Row label="已剪切">
        <div className={tableCard}>
          <Table {...shared} rows={inboxFiles.slice(0, 3)} cut={new Set(["budget"])} />
        </div>
      </Row>
      <Row label="5000 行，行高 36">
        <TableLive all={tableMany} dense />
      </Row>
      <Row label="窄的时候">
        <div className="w-120">
          <TableLive all={inboxFiles} />
        </div>
      </Row>
    </>
  );
}
