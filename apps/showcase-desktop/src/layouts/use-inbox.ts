import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { toast } from "@/components/ui/toast";
import { attempt } from "./attempt";
import {
  copyName,
  type DocumentFilter,
  type DocumentItem,
  type DocumentSort,
  filterDocuments,
  nameProblem,
  NO_FILTER,
  sortDocuments,
} from "./documents";
import { useHere } from "./use-here";
import { useKept } from "./use-kept";

/** 去服务器改，改好了再返回，这时 documents 里已经是新的。没成功时返回原因 */
type Change<Args extends unknown[]> = (...args: Args) => Promise<string | undefined>;

export type InboxChanges = {
  onRename: Change<[id: string, name: string]>;
  /** 加上这几份副本。id 是新的，服务器要照着用 */
  onAdd: Change<[copies: readonly DocumentItem[]]>;
  onRemove: Change<[list: readonly DocumentItem[]]>;
};

/** 筛选菜单里勾的，搜索不算 */
export type InboxFilter = Omit<DocumentFilter, "query">;

type Options = InboxChanges & {
  documents: readonly DocumentItem[];
  /** 打开时选中哪几份，写它们的 id */
  selected?: readonly string[];
  /** 搜索框里写的 */
  query?: string;
  /** 打开时已经勾了哪些筛选 */
  filter?: InboxFilter;
  /** 现在不能选、不能打开的，例如离线时没下载的 */
  isLocked?: (item: DocumentItem) => boolean;
  /** 现在的时间，副本的修改时间用它 */
  now: string;
};

const never = () => false;

/** 还没被服务器收下的一份副本。done 是那一次请求，没成功时给出原因 */
type Adding = { copy: DocumentItem; done: Promise<string | undefined> };

/** 服务器收下以后 documents 里也有了，不能出现两份 */
const withCopies = (all: readonly DocumentItem[], adding: readonly Adding[]) => [
  ...adding.map(({ copy }) => copy).filter(({ id }) => !all.some((item) => item.id === id)),
  ...all,
];

/** 收件箱的数据和操作，不管长什么样。数据归外面，这里只管排序、筛选、选中和怎么改 */
export function useInbox({
  documents,
  selected: first = [],
  query = "",
  filter: firstFilter = NO_FILTER,
  isLocked = never,
  now,
  onRename,
  onAdd,
  onRemove,
}: Options) {
  /** 副本不等服务器，先显示出来 */
  const [adding, setAdding] = useKept<readonly Adding[]>("adding", []);
  const items = useMemo(() => withCopies(documents, adding), [documents, adding]);
  const [sort, setSort] = useKept<DocumentSort>("sort", { key: "modified", direction: "desc" });
  const [filter, setFilter] = useKept<InboxFilter>("filter", firstFilter);
  const [selected, setSelected] = useKept<ReadonlySet<string>>("selected", () => new Set(first));
  /** 正在改哪一份的名称 */
  const [renaming, setRenaming] = useState<string | null>(null);

  const rows = useMemo(
    () => sortDocuments(filterDocuments(items, { ...filter, query }), sort),
    [items, filter, query, sort],
  );
  /** 选中的里面看得见、能动的。操作只对它们生效，免得删到搜索去掉的 */
  const chosen = useMemo(
    () => rows.filter((item) => selected.has(item.id) && !isLocked(item)),
    [rows, selected, isLocked],
  );
  const here = useHere();
  /** 改名框还在不在。等结果时可能换到了宫格，或者那一行被筛掉了 */
  const field = useRef<string | null>(null);
  useLayoutEffect(() => {
    field.current = rows.some(({ id }) => id === renaming) ? renaming : null;
  });
  const owners = useMemo(() => [...new Set(items.map(({ owner }) => owner))], [items]);

  return {
    rows,
    chosen,
    owners,
    sort,
    setSort,
    filter,
    setFilter,
    selected,
    setSelected,
    /** 数据里还有它。被搜索、筛选去掉的，清空条件以后照样选中 */
    isHidden: (id: string) => items.some((item) => item.id === id),
    selectAll: () =>
      setSelected(new Set(rows.filter((item) => !isLocked(item)).map(({ id }) => id))),
    renaming,
    setRenaming,
    /** 名称不行、服务器没改成时返回原因，框留着接着改 */
    rename(id: string, name: string) {
      const others = items.filter((item) => item.id !== id).map((item) => item.name);
      const wrong = nameProblem(name, others);
      if (wrong) return wrong;
      const save = async () => {
        // 副本还没被收下，服务器不认得它，等收下了再改
        const lost = await adding.find(({ copy }) => copy.id === id)?.done;
        const reason = lost ?? (await attempt(() => onRename(id, name.trim())));
        // 框已经不在了，原因没有地方写。副本没建成的，那边已经说过了
        if (reason && !lost && (!here.current || field.current !== id)) {
          setRenaming((now) => (now === id ? null : now));
          toast.error(`没有改名：${reason}`);
        }
        return reason;
      };
      return save();
    },
    /** 没成功时返回原因。还没被收下的副本等收下了再删，没建成的不用删 */
    async remove(list: readonly DocumentItem[]) {
      const lost = await Promise.all(
        list.map(({ id }) => adding.find(({ copy }) => copy.id === id)?.done),
      );
      const left = list.filter((_, index) => !lost[index]);
      return left.length > 0 ? attempt(() => onRemove(left)) : undefined;
    },
    /** 每一份多一个副本，选中的换成副本。没做成的拿掉，选回原来的 */
    duplicate(list: readonly DocumentItem[]) {
      // 点了两下：第一下以后选中的已经换成副本，不再给副本做副本
      if (list.every(({ id }) => adding.some(({ copy }) => copy.id === id))) return;
      const names = items.map(({ name }) => name);
      const copies = list.map((item) => {
        const name = copyName(item.name, names);
        names.push(name);
        return { ...item, id: crypto.randomUUID(), name, modified: now };
      });
      const made: ReadonlySet<string> = new Set(copies.map(({ id }) => id));
      setSelected(made);
      const done = attempt(() => onAdd(copies));
      setAdding((all) => [...copies.map((copy) => ({ copy, done })), ...all]);
      void done.then((reason) => {
        setAdding((all) => all.filter(({ copy }) => !made.has(copy.id)));
        if (!reason) return;
        // 等的时候又选了别的，就不动它
        setSelected((latest) => (latest === made ? selected : latest));
        toast.error(`没有创建副本：${reason}`);
      });
    },
  };
}

export type InboxState = ReturnType<typeof useInbox>;
