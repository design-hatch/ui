// 编辑器开着哪些标签、分成几栏。不依赖界面，测试直接加载这个文件

export type Pane = {
  /** 分屏、合并以后还认得出是原来的哪一栏 */
  key: number;
  /** 打开的文档，照标签的先后 */
  tabs: readonly string[];
  /** 正在看的那一份，都关了就没有 */
  current: string | undefined;
};
/** 一栏，或者左右两栏 */
export type Panes = {
  list: readonly Pane[];
  /** 正在用第几栏：菜单、快捷键和大纲都归它 */
  active: number;
};
export type Side = "left" | "right";

const change = (panes: Panes, index: number, next: Partial<Pane>): Panes => ({
  ...panes,
  list: panes.list.map((pane, at) => (at === index ? { ...pane, ...next } : pane)),
});

export const activate = (panes: Panes, index: number): Panes =>
  panes.active === index || !panes.list[index] ? panes : { ...panes, active: index };

/** 在第几栏里打开，已经开着就换过去，新的排在正在看的后面。不写第几栏就是正在用的那一栏 */
export function openIn(panes: Panes, id: string, index = panes.active): Panes {
  const pane = panes.list[index];
  if (!pane) return panes;
  const { tabs, current } = pane;
  const at = current === undefined ? tabs.length : tabs.indexOf(current) + 1;
  const next = tabs.includes(id) ? tabs : [...tabs.slice(0, at), id, ...tabs.slice(at)];
  return { ...change(panes, index, { tabs: next, current: id }), active: index };
}

export const reorder = (panes: Panes, index: number, tabs: readonly string[]) =>
  change(panes, index, { tabs });

/** 关掉一个标签。关的是正在看的，换到右边补上来的，没有就左边的；分了两栏时，关光的那一栏收起来 */
export function closeTab(panes: Panes, index: number, id: string): Panes {
  const pane = panes.list[index];
  const at = pane?.tabs.indexOf(id) ?? -1;
  if (!pane || at < 0) return panes;
  const tabs = pane.tabs.filter((tab) => tab !== id);
  const current = pane.current === id ? (tabs[at] ?? tabs[at - 1]) : pane.current;
  const left = change(panes, index, { tabs, current });
  return tabs.length === 0 ? joinPanes(left, index) : left;
}

/** 收起第几栏，剩下的占满。只在它里面开着的标签挪过去，不会悄悄没了 */
export function joinPanes(panes: Panes, index: number): Panes {
  const gone = panes.list[index];
  const [kept] = panes.list.filter((_, at) => at !== index);
  if (!gone || !kept) return panes;
  const tabs = [...kept.tabs, ...gone.tabs.filter((tab) => !kept.tabs.includes(tab))];
  return { list: [{ ...kept, tabs, current: kept.current ?? tabs[0] }], active: 0 };
}

/** 分成左右两栏，两边开着的一样，新的一栏在 side 那边，看的是 id */
export function splitPane(panes: Panes, id: string, side: Side): Panes {
  const [pane] = panes.list;
  if (!pane || panes.list.length > 1) return panes;
  const added = { ...pane, key: pane.key + 1, current: id };
  return side === "left" ? { list: [added, pane], active: 0 } : { list: [pane, added], active: 1 };
}

/** 还有别的栏开着它，这里关掉不用问要不要保存 */
export const openElsewhere = (panes: Panes, index: number, id: string) =>
  panes.list.some((pane, at) => at !== index && pane.tabs.includes(id));
