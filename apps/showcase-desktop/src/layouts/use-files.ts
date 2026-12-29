import { startTransition, useMemo, useOptimistic, useRef, useState } from "react";
import { toast } from "@/components/ui/toast";
import { attempt } from "./attempt";
import {
  clashes,
  copiesOf,
  type FileFilter,
  type FileItem,
  type FileSort,
  filterFiles,
  freeName,
  itemNames,
  NO_FILE_FILTER,
  pathOf,
  sameNameProblem,
  sortFiles,
  withCounts,
  withInside,
} from "./files";
import { useKept } from "./use-kept";
import { useRemembered } from "./use-remembered";

/** 去服务器改，改好了再返回，这时 items 里已经是新的。没成功时返回原因 */
type Change<Args extends unknown[]> = (...args: Args) => Promise<string | undefined>;
/** 能改的几样 */
export type FileEdit = Partial<
  Pick<FileItem, "name" | "starred" | "color" | "opacity" | "width" | "height">
>;

export type FileChanges = {
  onUpdate: Change<[ids: readonly string[], edit: FileEdit]>;
  /** 新建的文件夹、副本。id 是新的，服务器要照着用 */
  onAdd: Change<[items: readonly FileItem[]]>;
  /** 文件夹连里面的一起删 */
  onRemove: Change<[ids: readonly string[]]>;
  /** 移到哪个文件夹，最上面一级是 undefined */
  onMove: Change<[ids: readonly string[], parent: string | undefined]>;
};

export type FilesOptions = FileChanges & {
  /** 所有文件夹里的放在一起，用 parent 分 */
  items: readonly FileItem[];
  /** 现在打开的文件夹，最上面一级是 undefined */
  folder?: string;
  onFolderChange?: (folder: string | undefined) => void;
  /** 打开时选中哪几项，写它们的 id */
  selected?: readonly string[];
  /** 搜索框里写的。写了就在所有文件夹里找 */
  query?: string;
  onClearQuery?: () => void;
  now: string;
};

export type FileView = "grid" | "list";
const isView = (value: unknown): value is FileView => value === "grid" || value === "list";

/** 服务器收下以后数据里也有了，再加一遍也不会多出来 */
const adding = (items: readonly FileItem[]) => (all: readonly FileItem[]) => [
  ...all,
  ...items.filter(({ id }) => !all.some((item) => item.id === id)),
];
const editing =
  (ids: readonly string[], edit: FileEdit & Pick<FileItem, "parent">) =>
  (all: readonly FileItem[]) =>
    all.map((item) => (ids.includes(item.id) ? { ...item, ...edit } : item));

/** 文件夹的数据和操作，不管长什么样。侧边栏的树、中间的内容和检查器用同一份 */
export function useFiles({
  items,
  folder,
  onFolderChange,
  selected: first = [],
  query = "",
  onClearQuery,
  now,
  onUpdate,
  onAdd,
  onRemove,
  onMove,
}: FilesOptions) {
  /** 不等服务器，先显示改好的样子 */
  const [latest, show] = useOptimistic(
    items,
    (all, change: (all: readonly FileItem[]) => readonly FileItem[]) => change(all),
  );
  const all = useMemo(() => withCounts(latest), [latest]);
  const find = useMemo(() => {
    const index = new Map(all.map((item) => [item.id, item]));
    return (id: string) => index.get(id);
  }, [all]);

  const [view, setView] = useRemembered<FileView>("files-view", "grid", isView);
  const [sort, setSort] = useKept<FileSort>("files-sort", { key: "added", direction: "asc" });
  const [filter, setFilter] = useKept<FileFilter>("files-filter", NO_FILE_FILTER);
  const [selected, setSelected] = useKept<ReadonlySet<string>>("selected", () => new Set(first));
  /** 正在改哪一项的名称，框在哪边 */
  const [renaming, setRenaming] = useState<{ id: string; at: "tree" | "list" } | null>(null);
  const [clipboard, setClipboard] = useState<{ ids: readonly string[]; cut: boolean } | null>(null);
  /** 树里展开着哪些文件夹 */
  const [expanded, setExpanded] = useKept<ReadonlySet<string>>(
    "files-expanded",
    () => new Set(pathOf(items, folder).map(({ id }) => id)),
  );
  /** 正在看大图的是哪一张 */
  const [viewing, setViewing] = useState<string | null>(null);
  /** 点了树里的一个文件：树上停在它，不停在它的文件夹 */
  const [picked, setPicked] = useState<string>();

  const rows = useMemo(() => {
    const here = query ? all : all.filter(({ parent }) => parent === folder);
    return sortFiles(filterFiles(here, query, filter), sort);
  }, [all, query, folder, filter, sort]);
  /** 选中的里面看得见的。操作只对它们生效 */
  const chosen = useMemo(() => rows.filter(({ id }) => selected.has(id)), [rows, selected]);
  const path = useMemo(() => pathOf(all, folder), [all, folder]);
  const isPicked = picked !== undefined && selected.size === 1 && selected.has(picked);

  /** 还没加好的几项。这时改名要等一等，不然服务器还不认得 */
  const arriving = useRef(new Map<string, Promise<unknown>>());
  const add = (added: readonly FileItem[], tops: readonly string[], failed: string) => {
    const before = selected;
    const made = new Set(tops);
    setSelected(made);
    startTransition(async () => {
      show(adding(added));
      const request = attempt(() => onAdd(added));
      for (const { id } of added) arriving.current.set(id, request);
      const reason = await request;
      for (const { id } of added) arriving.current.delete(id);
      if (!reason) return;
      // 等的时候又选了别的，就不动它
      setSelected((latest) => (latest === made ? before : latest));
      toast.error(`${failed}：${reason}`);
    });
  };
  const namesIn = (parent: string | undefined) =>
    all.filter((item) => item.parent === parent).map(({ name }) => name);

  /** 副本用新的 id 和现在的时间 */
  const fresh = { now, newId: () => crypto.randomUUID() };

  /** 没传完的动不了。返回 true 时已经说过原因 */
  const blocked = (list: readonly FileItem[]) => {
    const busy = list.filter(({ upload }) => upload);
    if (busy.length === 0) return false;
    toast.text(`${itemNames(busy).trim()}还没传完，传完再试`);
    return true;
  };

  const openFolder = (id: string | undefined) => {
    if (query) onClearQuery?.();
    setPicked(undefined);
    setViewing(null);
    if (id === folder) return;
    setSelected(new Set());
    // 从别处打开的，树里也要看得到它
    const parents = pathOf(all, id).slice(0, -1);
    setExpanded((now) => new Set([...now, ...parents.map((parent) => parent.id)]));
    onFolderChange?.(id);
  };

  /** 移动或复制到一个文件夹里，动不了时说原因，返回 false */
  const send = (ids: readonly string[], parent: string | undefined, copy: boolean): boolean => {
    const list = ids.flatMap((id) => find(id) ?? []);
    if (list.length === 0 || blocked(list)) return false;
    if (copy) {
      const { copies, tops } = copiesOf(all, ids, () => parent, fresh);
      add(copies, parent === folder ? tops : ids, `没有复制${itemNames(list)}`);
      return true;
    }
    const moved = list.filter((item) => item.parent !== parent).map(({ id }) => id);
    const [clash] = clashes(all, moved, parent);
    if (clash) {
      toast.error(`那里已经有“${clash}”了，改个名称再移动`);
      return false;
    }
    if (moved.length === 0) return true;
    startTransition(async () => {
      show(editing(moved, { parent }));
      const reason = await attempt(() => onMove(moved, parent));
      if (reason) toast.error(`没有移动${itemNames(list)}：${reason}`);
    });
    return true;
  };

  return {
    all,
    find,
    folder,
    path,
    query,
    /** 在哪个文件夹里，搜索结果里要写明 */
    placeOf: ({ parent }: FileItem) =>
      (parent === undefined ? undefined : find(parent)?.name) ?? "全部文件",
    clearConditions: () => {
      setFilter(NO_FILE_FILTER);
      onClearQuery?.();
    },
    rows,
    chosen,
    selected,
    setSelected,
    selectAll: () => setSelected(new Set(rows.map(({ id }) => id))),
    /** 数据里还有它，只是没列出来 */
    isHidden: (id: string) => find(id) !== undefined,
    view,
    setView,
    sort,
    setSort,
    filter,
    setFilter,
    now,
    viewing: rows.find((item) => item.id === viewing),
    setViewing,
    expanded,
    setExpanded,

    openFolder,
    /** 打开它在的文件夹，选中它 */
    reveal(id: string) {
      const item = find(id);
      if (!item) return;
      openFolder(item.parent);
      setSelected(new Set([id]));
    },
    /** 树上停在哪一项：现在的文件夹，或者刚在树里点的文件 */
    treeKey: isPicked ? picked : folder,
    /** 在树里点了一项：文件夹就打开它，文件就到它的文件夹里选中它 */
    pickInTree(id: string) {
      const item = find(id);
      if (!item) return;
      if (item.folder) return openFolder(id);
      openFolder(item.parent);
      setSelected(new Set([id]));
      setPicked(id);
    },

    renaming,
    setRenaming,
    /** 名称不行、服务器没改成时返回原因，框留着接着改 */
    async rename(id: string, name: string) {
      const item = find(id);
      if (!item) return "它已经不在了";
      if (item.upload) return "还没传完，传完再改";
      const others = all.filter((one) => one.parent === item.parent && one.id !== id);
      const problem = sameNameProblem(
        name,
        others.map((one) => one.name),
      );
      if (problem) return problem;
      await arriving.current.get(id);
      return attempt(() => onUpdate([id], { name: name.trim() }));
    },
    /** 收藏、标记色、尺寸：先改了再说，没改成就退回去 */
    edit(ids: readonly string[], change: Omit<FileEdit, "name">) {
      startTransition(async () => {
        show(editing(ids, change));
        const reason = await attempt(() => onUpdate(ids, change));
        if (reason) toast.error(`没有改成：${reason}`);
      });
    },
    /** 在现在的文件夹里新建一个，马上改名称 */
    createFolder(at: "tree" | "list" = "list") {
      if (query) onClearQuery?.();
      setFilter(NO_FILE_FILTER);
      const id = crypto.randomUUID();
      const name = freeName("新建文件夹", namesIn(folder));
      add([{ id, name, folder: true, parent: folder, modified: now }], [id], "没有新建文件夹");
      setRenaming({ id, at });
    },
    /** 每一项旁边多一个副本，选中的换成副本 */
    duplicate(list: readonly FileItem[]) {
      if (blocked(list)) return;
      const ids = list.map(({ id }) => id);
      const { copies, tops } = copiesOf(all, ids, ({ parent }) => parent, fresh);
      add(copies, tops, "没有创建副本");
    },
    move: send,
    /** 现在就在那个文件夹里的不用移 */
    canMove: (ids: readonly string[], to: string) =>
      ids.some((id) => find(id)?.parent !== to) && !withInside(all, ids).has(to),
    cut: useMemo(() => new Set(clipboard?.cut ? clipboard.ids : []), [clipboard]),
    cutItems: (ids: readonly string[]) => setClipboard(ids.length ? { ids, cut: true } : null),
    copyItems: (ids: readonly string[]) => setClipboard({ ids, cut: false }),
    canPaste: !!clipboard?.ids.some((id) => find(id)),
    /** 贴到现在的文件夹里 */
    paste() {
      if (!clipboard) return;
      if (query) onClearQuery?.();
      const { ids, cut } = clipboard;
      if (folder !== undefined && withInside(all, ids).has(folder))
        return toast.error("不能放进它自己里面");
      if (send(ids, folder, !cut) && cut) {
        setClipboard(null);
        setSelected(new Set(ids));
      }
    },

    blocked,
    /** 确认过以后真的删。打开着的文件夹也在里面时，回到它的上一级 */
    async remove(ids: readonly string[]) {
      const reason = await onRemove(ids);
      if (!reason) {
        const gone = withInside(all, ids);
        const top = path.find(({ id }) => gone.has(id));
        if (top) openFolder(top.parent);
      }
      return reason;
    },
  };
}

export type FilesState = ReturnType<typeof useFiles>;
