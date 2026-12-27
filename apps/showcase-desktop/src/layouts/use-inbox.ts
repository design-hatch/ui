import { useMemo, useState } from "react";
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

type Options = {
  documents: readonly DocumentItem[];
  /** 打开时选中哪几份，写它们的 id */
  selected?: readonly string[];
  /** 搜索框里写的 */
  query?: string;
  /** 现在的时间，副本的修改时间用它 */
  now: string;
};

/** 收件箱的数据和操作，不管长什么样 */
export function useInbox({ documents, selected: first = [], query = "", now }: Options) {
  const [items, setItems] = useState(documents);
  const [sort, setSort] = useState<DocumentSort>({ key: "modified", direction: "desc" });
  const [filter, setFilter] = useState<Omit<DocumentFilter, "query">>(NO_FILTER);
  const [selected, setSelected] = useState<ReadonlySet<string>>(() => new Set(first));
  /** 正在改哪一份的名称 */
  const [renaming, setRenaming] = useState<string | null>(null);

  const rows = useMemo(
    () => sortDocuments(filterDocuments(items, { ...filter, query }), sort),
    [items, filter, query, sort],
  );
  /** 选中的里面看得见的。操作只对它们生效，免得删到搜索去掉的 */
  const chosen = useMemo(() => rows.filter(({ id }) => selected.has(id)), [rows, selected]);
  const owners = useMemo(() => [...new Set(documents.map(({ owner }) => owner))], [documents]);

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
    /** 被搜索、筛选去掉了，但是还在。清空条件以后照样选中 */
    isHidden: (id: string) => items.some((item) => item.id === id),
    selectAll: () => setSelected(new Set(rows.map(({ id }) => id))),
    renaming,
    setRenaming,
    /** 名称不行时返回原因 */
    rename(id: string, name: string): string | undefined {
      const others = items.filter((item) => item.id !== id).map((item) => item.name);
      const problem = nameProblem(name, others);
      if (!problem)
        setItems((all) =>
          all.map((item) => (item.id === id ? { ...item, name: name.trim() } : item)),
        );
      return problem;
    },
    /** 每一份多一个副本，做好以后选中的是副本 */
    duplicate(list: readonly DocumentItem[]) {
      const names = items.map(({ name }) => name);
      const copies = list.map((item) => {
        const name = copyName(item.name, names);
        names.push(name);
        return { ...item, id: crypto.randomUUID(), name, modified: now };
      });
      setItems((all) => [...copies, ...all]);
      setSelected(new Set(copies.map(({ id }) => id)));
    },
    remove(list: readonly DocumentItem[]) {
      const ids = new Set(list.map(({ id }) => id));
      setItems((all) => all.filter(({ id }) => !ids.has(id)));
      setSelected((now) => new Set([...now].filter((id) => !ids.has(id))));
    },
  };
}

export type InboxState = ReturnType<typeof useInbox>;
