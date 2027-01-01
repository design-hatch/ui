import {
  Copy,
  Ellipsis,
  FileText,
  Folder,
  FolderOpen,
  Image,
  Inbox,
  Pencil,
  Sheet,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@ui/desktop/button";
import { ContextMenu } from "@ui/desktop/context-menu";
import { DropdownMenu, MenuDivider, MenuItem } from "@ui/desktop/dropdown-menu";
import { IconButton } from "@ui/desktop/icon-button";
import { PageState } from "@ui/desktop/page-state";
import { NameCell, Table, type TableColumn, type TableSort } from "@ui/desktop/table";
import { Tag } from "@ui/desktop/tag";
import { PersonCell } from "../../components/person-cell";
import { Row } from "../../row";
import {
  type InboxFile,
  inboxFiles,
  inboxFileSize,
  inboxFolderFiles,
  inboxManyFiles,
} from "../../samples/inbox-files";

const TABLE_ICONS = { doc: FileText, sheet: Sheet, image: Image, folder: Folder };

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
    render: ({ state, tone }) => state && <Tag tone={tone}>{state}</Tag>,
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
const tableCard = "w-full overflow-hidden rounded-ui-xl bg-ui-bg-surface ground-ui-surface";

const tableSorted = (rows: readonly InboxFile[], { key, direction }: TableSort) => {
  const by = (a: InboxFile, b: InboxFile) =>
    key === "size"
      ? (a.size ?? 0) - (b.size ?? 0)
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
  const [selected, setSelected] = useState<ReadonlySet<string>>(
    new Set(rowDisabled ? [] : ["notes"]),
  );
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
            padded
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

const tableFolder = ({ kind }: InboxFile) => kind === "folder";

/** 改名、剪切粘贴、拖进文件夹、右键 */
function TableFolders() {
  const [files, setFiles] = useState(inboxFolderFiles);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [cut, setCut] = useState<ReadonlySet<string>>(new Set());
  const [renaming, setRenaming] = useState<string | null>(null);
  const [last, setLast] = useState("");
  const namesOf = (keys: readonly string[]) =>
    files
      .filter(({ id }) => keys.includes(id))
      .map(({ name }) => name)
      .join("、");
  const remove = (keys: readonly string[], said: string) => {
    setFiles(files.filter(({ id }) => !keys.includes(id)));
    setCut(new Set());
    setLast(said);
  };
  const [first] = selected;
  const menu = (
    <>
      <MenuItem
        icon={Pencil}
        shortcut={{ mac: "enter", windows: "f2" }}
        disabled={selected.size !== 1}
        onSelect={() => first !== undefined && setRenaming(first)}
      >
        重命名
      </MenuItem>
      <MenuDivider />
      <MenuItem
        icon={Trash2}
        danger
        disabled={selected.size === 0}
        onSelect={() => remove([...selected], `删除了${namesOf([...selected])}`)}
      >
        删除
      </MenuItem>
    </>
  );
  return (
    <div className="w-full">
      <div className={tableCard}>
        <ContextMenu menu={menu}>
          <Table
            padded
            label="项目文件"
            columns={TABLE_COLUMNS}
            rows={files}
            rowKey={tableKey}
            rowLabel={tableLabel}
            rowFolder={tableFolder}
            className="h-100"
            selected={selected}
            onSelectedChange={setSelected}
            onOpen={(key) => setLast(`打开了${namesOf([key])}`)}
            onDelete={(keys) => remove(keys, `删除了${namesOf(keys)}`)}
            cut={cut}
            onCut={(keys) => setCut(new Set(keys))}
            onCopy={(keys) => setLast(`复制了${namesOf(keys)}`)}
            onPaste={() => {
              setLast(cut.size > 0 ? `粘贴了${namesOf([...cut])}` : "没有可粘贴的");
              setCut(new Set());
            }}
            renaming={renaming}
            onRenamingChange={setRenaming}
            onRename={(key, name) => {
              if (files.some((file) => file.id !== key && file.name === name))
                return "已经有同名的文件";
              setFiles(files.map((file) => (file.id === key ? { ...file, name } : file)));
              setLast(`改名为${name}`);
              return undefined;
            }}
            onMove={(keys, into, copy) =>
              copy
                ? setLast(`${namesOf(keys)}复制到了${namesOf([into])}`)
                : remove(keys, `${namesOf(keys)}移到了${namesOf([into])}`)
            }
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
    padded: true,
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
          <Table
            {...shared}
            rows={[]}
            empty={
              <PageState
                icon={Inbox}
                size="sm"
                title="还没有内容"
                message="新建或拖入文件后会显示在这里"
              />
            }
          />
        </div>
      </Row>
      <Row label="不能选">
        <div className={tableCard}>
          <Table
            padded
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
      <Row label="有文件夹，能改名、拖动">
        <TableFolders />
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
