// 收件箱里的一份文件长什么样，和怎么筛选、排序、写成字。不依赖界面，测试直接加载这个文件

export const STATUSES = ["待审核", "进行中", "已完成", "已过期"] as const;
export type DocumentStatus = (typeof STATUSES)[number];
/** 标签的颜色，照 foundations 的“使用规则” */
export const STATUS_TONES = {
  待审核: "warning",
  进行中: "info",
  已完成: "success",
  已过期: "neutral",
} as const satisfies Record<DocumentStatus, string>;

export type DocumentItem = {
  id: string;
  name: string;
  kind: "text" | "sheet" | "image" | "slides";
  status: DocumentStatus;
  /** 负责人 */
  owner: string;
  /** 2026-12-23 14:30 这样的写法，能直接比先后 */
  modified: string;
  /** 字节 */
  size: number;
  /** 只在云端，没有下载到这台电脑，离线时打不开 */
  cloudOnly?: boolean;
};

export type SortKey = "name" | "status" | "owner" | "modified" | "size";
export type DocumentSort = { key: SortKey; direction: "asc" | "desc" };
/** 时间先看新的，大小先看大的，其余从头排 */
export const firstDirection = (key: SortKey) =>
  key === "modified" || key === "size" ? "desc" : "asc";

const names = new Intl.Collator("zh-Hans-CN", { numeric: true });
const COMPARE: Record<SortKey, (a: DocumentItem, b: DocumentItem) => number> = {
  name: (a, b) => names.compare(a.name, b.name),
  status: (a, b) => STATUSES.indexOf(a.status) - STATUSES.indexOf(b.status),
  owner: (a, b) => names.compare(a.owner, b.owner),
  modified: (a, b) => (a.modified < b.modified ? -1 : a.modified > b.modified ? 1 : 0),
  size: (a, b) => a.size - b.size,
};

/** 排好的新数组。一样的按名称排，每次排出来的先后都不变 */
export function sortDocuments(
  documents: readonly DocumentItem[],
  { key, direction }: DocumentSort,
): DocumentItem[] {
  const sign = direction === "asc" ? 1 : -1;
  return [...documents].sort(
    (a, b) => sign * COMPARE[key](a, b) || COMPARE.name(a, b) || (a.id < b.id ? -1 : 1),
  );
}

export type DocumentFilter = {
  /** 搜索框里写的 */
  query: string;
  /** 一个都没勾就是不限 */
  statuses: readonly DocumentStatus[];
  owners: readonly string[];
};
export const NO_FILTER: DocumentFilter = { query: "", statuses: [], owners: [] };

/** 筛选菜单里勾了东西。搜索不算，它在另一个地方 */
export const hasFilter = ({ statuses, owners }: DocumentFilter) =>
  statuses.length > 0 || owners.length > 0;

/** 搜名称和负责人，几个词用空格隔开时都要有 */
export function filterDocuments(
  documents: readonly DocumentItem[],
  { query, statuses, owners }: DocumentFilter,
): readonly DocumentItem[] {
  const words = query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length && !statuses.length && !owners.length) return documents;
  return documents.filter(({ name, status, owner }) => {
    const text = `${name} ${owner}`.toLocaleLowerCase();
    return (
      words.every((word) => text.includes(word)) &&
      (!statuses.length || statuses.includes(status)) &&
      (!owners.length || owners.includes(owner))
    );
  });
}

/** 有就去掉，没有就加上。筛选菜单里点一项 */
export const toggled = <Value>(list: readonly Value[], value: Value): Value[] =>
  list.includes(value) ? list.filter((one) => one !== value) : [...list, value];

/** 今年的写 12-23 14:30，往年的写 2025-12-23 */
export const modifiedText = (modified: string, now: string) =>
  modified.slice(0, 4) === now.slice(0, 4) ? modified.slice(5, 16) : modified.slice(0, 10);

/** 今天的写“今天 14:30”，别的和列表里一样 */
export const dayText = (modified: string, now: string) =>
  modified.slice(0, 10) === now.slice(0, 10)
    ? `今天 ${modified.slice(11, 16)}`
    : modifiedText(modified, now);

const KINDS: Record<string, DocumentItem["kind"]> = {
  xls: "sheet",
  xlsx: "sheet",
  csv: "sheet",
  numbers: "sheet",
  ppt: "slides",
  pptx: "slides",
  key: "slides",
};

/** 拖进来的文件叫什么、算哪一种。列表里不写后缀，类型看图标 */
export function describeFile(fileName: string, type: string): Pick<DocumentItem, "name" | "kind"> {
  // 点开头的是整个名称，不算后缀
  const [, base, suffix] = /^(.+)\.([^.]+)$/.exec(fileName) ?? [];
  return {
    name: base ?? fileName,
    kind: type.startsWith("image/") ? "image" : (KINDS[suffix?.toLowerCase() ?? ""] ?? "text"),
  };
}

/** 副本的名称：项目计划 副本、项目计划 副本 2 */
export function copyName(name: string, taken: readonly string[]): string {
  const base = name.replace(/ 副本(?: \d+)?$/, "");
  for (let count = 1; ; count++) {
    const next = `${base} 副本${count > 1 ? ` ${count}` : ""}`;
    if (!taken.includes(next)) return next;
  }
}

/** 改名时哪里不对。没有问题返回 undefined */
export function nameProblem(name: string, others: readonly string[]): string | undefined {
  const text = name.trim();
  if (!text) return "写上名称";
  if (/[/\\:]/.test(text)) return "名称里不能有 / \\ 和 :";
  if (others.includes(text)) return `已经有“${text}”了，换一个名称`;
  return undefined;
}
