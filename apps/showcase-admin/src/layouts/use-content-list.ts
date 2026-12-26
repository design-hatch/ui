import { useMemo, useRef, useState } from "react";
import { wait } from "./attempt";
import type { Content, ContentStatus } from "./content";
import {
  type ContentFilter,
  matches,
  NO_FILTER,
  pageAt,
  sameSettings,
  type Sort,
  sorted,
  type ViewSettings,
} from "./content-filter";

export type ContentView = ViewSettings & {
  value: string;
  label: string;
  /** 大家共用的，例如“全部”，只能还原，不能把改动存进去 */
  fixed?: boolean;
};

export type ListMode = "table" | "cards";

/** 列表停在什么样子。刷新还在、能发给别人，靠的是把它写进网址 */
export type ListState = {
  filter: ContentFilter;
  sort: Sort | undefined;
  /** 藏起来的列 */
  hidden: readonly string[];
  /** 从 1 开始 */
  page: number;
  pageSize: number;
  /** 正在看的视图，没有视图时是 null */
  view: string | null;
  mode: ListMode;
};

type Options = {
  contents: readonly Content[];
  views: readonly ContentView[];
  /** 打开时停在什么样子，没写的用默认的 */
  initial: Partial<ListState>;
  selected: readonly string[];
  onStateChange?: (state: ListState) => void;
};

/** 内容列表的数据和操作，不管长什么样 */
export function useContentList({
  contents,
  views: firstViews,
  initial,
  selected: firstSelected,
  onStateChange,
}: Options) {
  const [items, setItems] = useState(contents);
  const [views, setViews] = useState(firstViews);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set(firstSelected));
  const [loading, setLoading] = useState(false);

  const [state, setState] = useState<ListState>(() => {
    const view = firstViews.find(({ value }) => value === initial.view);
    return {
      filter: view?.filter ?? NO_FILTER,
      sort: view?.sort,
      hidden: view?.hidden ?? [],
      page: 1,
      pageSize: 20,
      view: null,
      mode: "table",
      ...initial,
    };
  });
  // 搜索停顿 300 毫秒才触发，中间别的条件可能已经改了，所以每次都从最新的改起
  const latest = useRef(state);
  const update = (change: Partial<ListState>) => {
    const next = { ...latest.current, ...change };
    latest.current = next;
    setState(next);
    onStateChange?.(next);
  };

  const { filter, sort, hidden, pageSize, view } = state;
  const found = useMemo(() => items.filter((item) => matches(item, filter)), [items, filter]);
  const ordered = useMemo(() => sorted(found, sort), [found, sort]);
  const pageCount = Math.max(1, Math.ceil(found.length / pageSize));
  const page = Math.min(state.page, pageCount);
  const rows = ordered.slice((page - 1) * pageSize, page * pageSize);
  // 改了状态的可能已经不在结果里了，不能再算它，免得删到看不见的
  const chosen = useMemo(() => {
    const ids = found.filter(({ id }) => selected.has(id)).map(({ id }) => id);
    return new Set(ids);
  }, [found, selected]);

  const counted = useMemo(
    () =>
      views.map((one) => ({
        ...one,
        count: items.filter((item) => matches(item, one.filter)).length,
      })),
    [views, items],
  );
  const currentView = views.find(({ value }) => value === view);

  /** 换了条件就回到第 1 页，勾选也清掉，免得删到看不见的。没有真的变时什么都不动 */
  const refilter = (change: (filter: ContentFilter) => ContentFilter) => {
    const next = change(latest.current.filter);
    if (sameSettings({ filter: next }, { filter: latest.current.filter })) return;
    update({ filter: next, page: 1 });
    setSelected(new Set());
  };
  const showView = (next: ContentView) => {
    update({
      view: next.value,
      filter: next.filter,
      sort: next.sort,
      hidden: next.hidden ?? [],
      page: 1,
    });
    setSelected(new Set());
  };

  return {
    ...state,
    page,
    items,
    /** 筛出来的全部，已经排好序 */
    found: ordered,
    /** 这一页的 */
    rows,
    loading,
    selected: chosen,
    setSelected,
    /** 变了就该滚回最上面 */
    scrollKey: JSON.stringify([page, pageSize, filter, sort]),

    refilter,
    setSort: (next: Sort | undefined) => update({ sort: next, page: 1 }),
    setHidden: (next: readonly string[]) => update({ hidden: next }),
    setPage: (next: number) => update({ page: next }),
    setPageSize: (next: number) => update({ pageSize: next, page: 1 }),
    setMode: (next: ListMode) => update({ mode: next }),

    views: counted,
    modified: currentView !== undefined && !sameSettings(state, currentView),
    canSaveView: currentView !== undefined && !currentView.fixed,
    showView: (value: string) => {
      const next = views.find((one) => one.value === value);
      if (next) showView(next);
    },
    resetView: () => currentView && showView(currentView),
    /** 把现在的条件、排序和列存进正在看的视图 */
    saveView: async () => {
      const { filter, sort, hidden } = latest.current;
      await wait(800);
      setViews((before) =>
        before.map((one) => (one.value === view ? { ...one, filter, sort, hidden } : one)),
      );
    },
    /** 存成新的视图并换过去。第一次存时，前面补上“全部” */
    addView: async (label: string) => {
      const { filter, sort, hidden } = latest.current;
      await wait(800);
      const value = `view-${Date.now()}`;
      setViews((before) => [
        ...(before.length > 0 ? before : [ALL_VIEW]),
        { value, label, filter, sort, hidden },
      ]);
      update({ view: value });
    },

    refresh: async () => {
      if (loading) return;
      setLoading(true);
      await wait(1200);
      setLoading(false);
    },
    remove: async (ids: ReadonlySet<string>) => {
      await wait(1000);
      setItems((before) => before.filter(({ id }) => !ids.has(id)));
    },
    replace: (next: Content) =>
      setItems((before) => before.map((item) => (item.id === next.id ? next : item))),
    /** 启用和停用互换 */
    toggle: (item: Content): ContentStatus => {
      const status = item.status === "停用" ? "启用" : "停用";
      setItems((before) =>
        before.map((other) => (other.id === item.id ? { ...other, status } : other)),
      );
      return status;
    },
    /** 让这一条露出来：它在哪一页就翻到哪一页 */
    reveal: (index: number) => {
      const next = pageAt(index, latest.current.pageSize);
      if (next !== latest.current.page) update({ page: next });
    },
  };
}

export type ContentListModel = ReturnType<typeof useContentList>;

export const ALL_VIEW: ContentView = {
  value: "all",
  label: "全部",
  filter: NO_FILTER,
  fixed: true,
};
