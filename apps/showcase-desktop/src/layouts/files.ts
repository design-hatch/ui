import { fileSize } from "./file-size.ts";

// 文件夹和文件长什么样，和怎么排序、筛选、起名、移动。不依赖界面，测试直接加载这个文件

/** 文件夹里的一项 */
export type FileEntry = {
  id: string;
  /** 文件带后缀写 */
  name: string;
} & (
  | {
      folder: true;
      /** 里面还有几项没读进来。都在同一份数据里时不用写，数一下就知道 */
      count?: number;
    }
  | {
      folder?: false;
      /** 字节 */
      size: number;
      /** 图片的地址，不是图片就不写 */
      src?: string;
    }
);

/** 能放进文件夹、能改的一项 */
export type FileItem = FileEntry & {
  /** 在哪个文件夹里。最上面一级的不写 */
  parent?: string;
  /** 2026-12-23 14:30 这样的写法，能直接比先后 */
  modified: string;
  /** 还没传完，或者没传成。这时不能改名、移动 */
  upload?: "running" | "failed";
  starred?: boolean;
  /** 标记色，#RRGGBB */
  color?: string;
  /** 标记色的不透明度，0 到 100，不写是 100 */
  opacity?: number;
  /** 图片的宽和高 */
  width?: number;
  height?: number;
};

/** 名称下面的小字：48 项、8.6 MB */
export const entryDetail = (entry: FileEntry) =>
  entry.folder ? `${entry.count ?? 0} 项` : fileSize(entry.size);

/** 没传完的写它传得怎么样 */
export const itemDetail = (item: FileItem) =>
  item.upload === "running"
    ? "正在上传"
    : item.upload === "failed"
      ? "上传失败"
      : entryDetail(item);

const KINDS = {
  image: "png jpg jpeg gif webp svg avif heic",
  text: "md txt doc docx pdf rtf",
  sheet: "csv xlsx xls",
  slides: "pptx ppt key",
  audio: "m4a mp3 wav",
} as const;
export type FileKind = "folder" | keyof typeof KINDS | "other";

/** 筛选菜单里的叫法，也是先后 */
export const FILE_KINDS: readonly { value: FileKind; label: string }[] = [
  { value: "folder", label: "文件夹" },
  { value: "image", label: "图片" },
  { value: "text", label: "文档" },
  { value: "sheet", label: "表格" },
  { value: "slides", label: "演示" },
  { value: "audio", label: "录音" },
  { value: "other", label: "其他" },
];

export function kindOf({ name, folder }: { name: string; folder?: boolean }): FileKind {
  if (folder) return "folder";
  const suffix = name.split(".").at(-1)?.toLowerCase() ?? "";
  const kinds = Object.entries(KINDS) as [keyof typeof KINDS, string][];
  return kinds.find(([, suffixes]) => suffixes.split(" ").includes(suffix))?.[0] ?? "other";
}

/** 每个文件夹里直接有哪些。最上面一级的键是 undefined */
export function byParent(all: readonly FileItem[]): ReadonlyMap<string | undefined, FileItem[]> {
  const folders = new Map<string | undefined, FileItem[]>();
  for (const item of all) {
    const list = folders.get(item.parent);
    if (list) list.push(item);
    else folders.set(item.parent, [item]);
  }
  return folders;
}

/** 把每个文件夹的 count 换成里面一共有几项：读进来的加上没读进来的 */
export function withCounts(all: readonly FileItem[]): readonly FileItem[] {
  const folders = byParent(all);
  return all.map((item) =>
    item.folder
      ? { ...item, count: (item.count ?? 0) + (folders.get(item.id)?.length ?? 0) }
      : item,
  );
}

/** 文件夹在前，里面照原来的先后 */
const foldersFirst = <Item extends { folder?: boolean }>(items: readonly Item[]): Item[] => [
  ...items.filter(({ folder }) => folder),
  ...items.filter(({ folder }) => !folder),
];

export type FileNode = { key: string; label: string; folder?: boolean; children?: FileNode[] };

/** 侧边栏里的树 */
export function treeOf(all: readonly FileItem[]): FileNode[] {
  const folders = byParent(all);
  const under = (parent?: string): FileNode[] =>
    foldersFirst(folders.get(parent) ?? []).map(({ id, name, folder }) =>
      folder
        ? { key: id, label: name, folder: true, children: under(id) }
        : { key: id, label: name },
    );
  return under();
}

/** 从最上面一级到这一项，包括它自己。没有这一项时是空的 */
export function pathOf(all: readonly FileItem[], id: string | undefined): FileItem[] {
  const items = new Map(all.map((item) => [item.id, item]));
  const path: FileItem[] = [];
  for (let at = id === undefined ? undefined : items.get(id); at;) {
    path.unshift(at);
    at = at.parent === undefined ? undefined : items.get(at.parent);
  }
  return path;
}

/** 这几项和它们里面的全部。删掉、移走文件夹时一起动 */
export function withInside(all: readonly FileItem[], ids: Iterable<string>): ReadonlySet<string> {
  const folders = byParent(all);
  const found = new Set<string>();
  const add = (id: string) => {
    if (found.has(id)) return;
    found.add(id);
    for (const child of folders.get(id) ?? []) add(child.id);
  };
  for (const id of ids) add(id);
  return found;
}

/** added 是放进来的先后 */
export type FileSortKey = "added" | "name" | "modified" | "size";
export type FileSort = { key: FileSortKey; direction: "asc" | "desc" };
/** 时间先看新的，大小先看大的，其余从头排 */
export const firstFileDirection = (key: FileSortKey) =>
  key === "modified" || key === "size" ? "desc" : "asc";

const names = new Intl.Collator("zh-Hans-CN", { numeric: true });
const byName = (a: FileItem, b: FileItem) => names.compare(a.name, b.name);
const amount = (item: FileItem) => (item.folder ? (item.count ?? 0) : item.size);
const COMPARE: Record<Exclude<FileSortKey, "added">, (a: FileItem, b: FileItem) => number> = {
  name: byName,
  modified: (a, b) => (a.modified < b.modified ? -1 : a.modified > b.modified ? 1 : 0),
  size: (a, b) => amount(a) - amount(b),
};

/** 文件夹一直在文件前面，各排各的 */
export function sortFiles(items: readonly FileItem[], { key, direction }: FileSort): FileItem[] {
  if (key === "added") return foldersFirst(direction === "asc" ? items : items.toReversed());
  const sign = direction === "asc" ? 1 : -1;
  return foldersFirst(items.toSorted((a, b) => sign * COMPARE[key](a, b) || byName(a, b)));
}

export type FileFilter = {
  /** 一个都没勾就是不限 */
  kinds: readonly FileKind[];
  /** 只看收藏的 */
  starred: boolean;
};
export const NO_FILE_FILTER: FileFilter = { kinds: [], starred: false };
export const hasFileFilter = ({ kinds, starred }: FileFilter) => kinds.length > 0 || starred;

/** 搜名称，几个词用空格隔开时都要有 */
export function filterFiles(
  items: readonly FileItem[],
  query: string,
  { kinds, starred }: FileFilter = NO_FILE_FILTER,
): readonly FileItem[] {
  const words = query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
  return items.filter((item) => {
    const text = item.name.toLocaleLowerCase();
    return (
      words.every((word) => text.includes(word)) &&
      (!kinds.length || kinds.includes(kindOf(item))) &&
      (!starred || !!item.starred)
    );
  });
}

/** 短、有字母的才是后缀，“发布说明 2.0”里的点不是。和 @/components/ui/file-name 的 splitName 一样 */
const EXTENSION = /^\.(?=.*[a-z])[a-z0-9_-]{1,12}$/i;

/** 后缀带点。文件夹、点开头的没有 */
export function splitFileName({ name, folder }: { name: string; folder?: boolean }) {
  const dot = folder ? -1 : name.lastIndexOf(".");
  return dot > 0 && EXTENSION.test(name.slice(dot))
    ? { stem: name.slice(0, dot), extension: name.slice(dot) }
    : { stem: name, extension: "" };
}

const same = (name: string) => name.trim().toLocaleLowerCase();
/** 系统里大小写不同也算同名 */
const has = (taken: readonly string[], name: string) =>
  taken.some((other) => same(other) === same(name));

/** 名称被占了就在后面加数字：新建文件夹 2 */
export function freeName(name: string, taken: readonly string[]): string {
  let next = name;
  for (let count = 2; has(taken, next); count++) next = `${name} ${count}`;
  return next;
}

/** 副本的名称，后缀留在最后：第一次会议 副本.md、第一次会议 副本 2.md */
export function fileCopyName(
  item: { name: string; folder?: boolean },
  taken: readonly string[],
): string {
  const { stem, extension } = splitFileName(item);
  const base = `${stem.replace(/ 副本(?: \d+)?$/, "")} 副本`;
  for (let count = 1; ; count++) {
    const next = `${base}${count > 1 ? ` ${count}` : ""}${extension}`;
    if (!has(taken, next)) return next;
  }
}

/** 同一个文件夹里不能重名。没有问题返回 undefined */
export const sameNameProblem = (name: string, others: readonly string[]) =>
  has(others, name) ? `已经有“${name.trim()}”了，换一个名称` : undefined;

/**
 * 复制这几项，文件夹连里面的一起。into 是各放到哪个文件夹，和那里的重名时叫副本。
 * tops 是复制出来的最外面那几项
 */
export function copiesOf(
  all: readonly FileItem[],
  ids: readonly string[],
  into: (item: FileItem) => string | undefined,
  { now, newId }: { now: string; newId: () => string },
): { copies: FileItem[]; tops: string[] } {
  const folders = byParent(all);
  const names = new Map<string | undefined, string[]>();
  const copies: FileItem[] = [];
  const copy = (item: FileItem, parent: string | undefined, name: string): string => {
    const id = newId();
    copies.push({ ...item, id, name, parent, modified: now, upload: undefined });
    for (const child of folders.get(item.id) ?? []) copy(child, id, child.name);
    return id;
  };
  const tops = all
    .filter(({ id }) => ids.includes(id))
    .map((item) => {
      const parent = into(item);
      const taken = names.get(parent) ?? (folders.get(parent) ?? []).map(({ name }) => name);
      const name = has(taken, item.name) ? fileCopyName(item, taken) : item.name;
      names.set(parent, [...taken, name]);
      return copy(item, parent, name);
    });
  return { copies, tops };
}

/** 移过去以后哪几个会重名：和那里本来有的，和一起移过去的 */
export function clashes(
  all: readonly FileItem[],
  ids: readonly string[],
  parent: string | undefined,
): string[] {
  const there = all.filter((item) => item.parent === parent && !ids.includes(item.id));
  const taken = there.map(({ name }) => name);
  return all
    .filter(({ id }) => ids.includes(id))
    .flatMap(({ name }) => {
      if (has(taken, name)) return [name];
      taken.push(name);
      return [];
    });
}

/** “议程.md”、 3 项 */
export const itemNames = (items: readonly { name: string }[]) =>
  items.length === 1 ? `“${items[0]?.name}”` : ` ${items.length} 项`;
