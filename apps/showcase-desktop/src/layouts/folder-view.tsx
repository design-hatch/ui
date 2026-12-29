import { Ellipsis } from "lucide-react";
import type { ReactNode } from "react";
import { DropdownMenu, MenuChoices } from "@/components/ui/dropdown-menu";
import { FileGrid } from "@/components/ui/file-item";
import { IconButton } from "@/components/ui/icon-button";
import { NameCell, Table, type TableColumn } from "@/components/ui/table";
import { modifiedText } from "./documents";
import { fileIcon } from "./file-icons";
import {
  type FileItem,
  type FileSort,
  type FileSortKey,
  firstFileDirection,
  itemDetail,
} from "./files";
import { takeDropped } from "./take-dropped";
import type { FilesState } from "./use-files";

const columnsOf = (
  { now, query, placeOf }: FilesState,
  places: boolean,
): TableColumn<FileItem>[] => [
  {
    key: "name",
    title: "名称",
    sortable: true,
    render: (item) => <NameCell icon={fileIcon(item)}>{item.name}</NameCell>,
  },
  ...(places && query
    ? [{ key: "place", title: "位置", width: 120, minor: true, render: placeOf }]
    : []),
  {
    key: "modified",
    title: "修改时间",
    width: 144,
    sortable: true,
    sortFirst: firstFileDirection("modified"),
    numeric: true,
    minor: true,
    render: ({ modified }) => modifiedText(modified, now),
  },
  {
    key: "size",
    title: "大小",
    width: 96,
    align: "right",
    sortable: true,
    sortFirst: firstFileDirection("size"),
    numeric: true,
    render: itemDetail,
  },
];

const keyOf = ({ id }: FileItem) => id;
const labelOf = ({ name }: FileItem) => name;
const isFolder = ({ folder }: FileItem) => !!folder;

export type FolderViewProps = {
  files: FilesState;
  /** 读屏念的名称 */
  label: string;
  /** 不止一个文件夹时，搜索结果写明在哪里 */
  places: boolean;
  /** 双击、回车。文件夹也从这里来 */
  onOpen: (item: FileItem) => void;
  onPreview: (item: FileItem) => void;
  onRemove: (list: readonly FileItem[]) => void;
  /** 从系统里拖来的，放在了一个文件夹上 */
  onDropFiles?: (files: readonly File[], folder: string) => void;
  /** 列表里行尾“更多”的菜单 */
  menu: (list: readonly FileItem[]) => ReactNode;
  empty: ReactNode;
};

/** 一个文件夹里的内容，宫格和列表两种样子。选中、改名、剪切、拖动的结果都在 useFiles 里 */
export function FolderView({
  files,
  label,
  places,
  onOpen,
  onPreview,
  onRemove,
  onDropFiles,
  menu,
  empty,
}: FolderViewProps) {
  const { rows, chosen, selected, setSelected, find, renaming, setRenaming } = files;
  const on = (run: (item: FileItem) => void) => (id: string) => {
    const item = find(id);
    if (item) run(item);
  };
  const common = {
    label,
    className: "min-h-0 flex-1",
    empty,
    selected,
    onSelectedChange: setSelected,
    hidden: files.isHidden,
    onOpen: on(onOpen),
    onPreview: on(onPreview),
    onDelete: () => onRemove(chosen),
    cut: files.cut,
    onCut: files.cutItems,
    onCopy: files.copyItems,
    onPaste: files.paste,
    onRename: files.rename,
    renaming: renaming?.at === "list" ? renaming.id : null,
    onRenamingChange: (id: string | null) => setRenaming(id === null ? null : { id, at: "list" }),
    onMove: files.move,
    canMove: files.canMove,
    onDropFiles: onDropFiles && takeDropped(onDropFiles),
    // 和侧边栏的树写一样的名字，两边能互相拖
    dragScope: "files",
  };
  if (files.view === "list")
    return (
      <Table
        {...common}
        inset
        columns={columnsOf(files, places)}
        rows={rows}
        rowKey={keyOf}
        rowLabel={labelOf}
        rowFolder={isFolder}
        sort={files.sort}
        onSortChange={(next) => files.setSort(next as FileSort)}
        actions={(item) => (
          <DropdownMenu
            align="end"
            trigger={<IconButton icon={Ellipsis} size="sm" label={`“${item.name}”的更多操作`} />}
          >
            {menu(selected.has(item.id) ? chosen : [item])}
          </DropdownMenu>
        )}
      />
    );
  return (
    <FileGrid
      {...common}
      items={rows.map((item) => ({
        key: item.id,
        name: item.name,
        // 搜索时几个文件夹里的混在一起，在哪里比多大要紧
        detail: places && files.query ? files.placeOf(item) : itemDetail(item),
        folder: item.folder,
        src: item.folder ? undefined : item.src,
      }))}
    />
  );
}

const KEYS = [
  { value: "added", label: "添加时间" },
  { value: "name", label: "名称" },
  { value: "modified", label: "修改时间" },
  { value: "size", label: "大小" },
] as const;

const TIME = { desc: "从新到旧", asc: "从旧到新" };
/** 顺序怎么叫，跟着排序方式变 */
const DIRECTIONS: Record<FileSortKey, Record<FileSort["direction"], string>> = {
  added: TIME,
  modified: TIME,
  size: { desc: "从大到小", asc: "从小到大" },
  name: { asc: "从 A 到 Z", desc: "从 Z 到 A" },
};

export function FileSortMenu({
  sort,
  onSortChange,
}: {
  sort: FileSort;
  onSortChange: (sort: FileSort) => void;
}) {
  const order =
    firstFileDirection(sort.key) === "desc"
      ? (["desc", "asc"] as const)
      : (["asc", "desc"] as const);
  return (
    <>
      <MenuChoices
        title="排序方式"
        options={KEYS}
        value={sort.key}
        onValueChange={(key) => onSortChange({ key, direction: firstFileDirection(key) })}
      />
      <MenuChoices
        title="顺序"
        options={order.map((value) => ({ value, label: DIRECTIONS[sort.key][value] }))}
        value={sort.direction}
        onValueChange={(direction) => onSortChange({ ...sort, direction })}
      />
    </>
  );
}
