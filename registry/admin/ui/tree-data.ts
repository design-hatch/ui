import type { ComponentType } from "react";

export type TreeNode = {
  /** 整棵树里不能重复 */
  value: string;
  label: string;
  /** 不传时，单选的树按有没有下级用文件夹和文件；勾选的树不带图标 */
  icon?: ComponentType<{ size?: number | string; className?: string }>;
  /** 写在后面的数量，例如部门有多少人 */
  count?: number;
  /** 不能选，有下级的还能展开 */
  disabled?: boolean;
  children?: readonly TreeNode[];
  /** 有下级，展开时才去读取，见 Tree 的 onLoad。读完放进 children，就不用再写它 */
  lazy?: boolean;
};

/** 勾选的样子：全选、选了一部分、没选 */
export type TreeCheck = "on" | "mixed" | "off";

export type TreeRow = {
  node: TreeNode;
  /** 第几级，从 0 开始 */
  level: number;
  parent: TreeNode | undefined;
  /** 在同一级里排第几，从 1 开始 */
  position: number;
  siblings: number;
  /** 能不能展开 */
  expandable: boolean;
  expanded: boolean;
};

// 树的计算，不碰界面

const childrenOf = (node: TreeNode) => node.children ?? [];

/** 从上往下看一遍所有的项 */
export function walkTree(
  nodes: readonly TreeNode[],
  visit: (node: TreeNode, parents: readonly TreeNode[]) => void,
  parents: readonly TreeNode[] = [],
) {
  for (const node of nodes) {
    visit(node, parents);
    if (node.children?.length) walkTree(node.children, visit, [...parents, node]);
  }
}

/** 按值找到一项和它的上级 */
export function findTreeNode(nodes: readonly TreeNode[], value: string) {
  let found: { node: TreeNode; parents: readonly TreeNode[] } | undefined;
  walkTree(nodes, (node, parents) => {
    if (node.value === value) found ??= { node, parents };
  });
  return found;
}

/** 要展开哪些，才看得到这几项 */
export function parentsOf(nodes: readonly TreeNode[], values: readonly string[]): string[] {
  const wanted = new Set(values);
  const open = new Set<string>();
  walkTree(nodes, (node, parents) => {
    if (wanted.has(node.value)) for (const parent of parents) open.add(parent.value);
  });
  return [...open];
}

/** 搜索的结果：哪些露出来，哪些因为下级里有找到的，要自动展开 */
export type TreeMatch = {
  shown: ReadonlySet<string>;
  open: ReadonlySet<string>;
  hits: Set<string>;
};

/** 名称里有这些字的，连同它们的上级和下级一起露出来。没有搜索时是 null */
export function matchTree(nodes: readonly TreeNode[], query: string): TreeMatch | null {
  const text = query.trim().toLowerCase();
  if (!text) return null;
  const shown = new Set<string>();
  const open = new Set<string>();
  const hits = new Set<string>();
  walkTree(nodes, (node, parents) => {
    const hit = node.label.toLowerCase().includes(text);
    if (hit) {
      hits.add(node.value);
      for (const parent of parents) {
        shown.add(parent.value);
        open.add(parent.value);
      }
    }
    if (hit || parents.some((parent) => hits.has(parent.value))) shown.add(node.value);
  });
  return { shown, open, hits };
}

/** 排出现在看得到的每一行 */
export function flattenNodes(
  nodes: readonly TreeNode[],
  isExpanded: (node: TreeNode) => boolean,
  match: TreeMatch | null = null,
  level = 0,
  parent?: TreeNode,
): TreeRow[] {
  const shown = match ? nodes.filter(({ value }) => match.shown.has(value)) : nodes;
  return shown.flatMap((node, index) => {
    const expandable = childrenOf(node).length > 0 || (node.lazy === true && !node.children);
    const expanded = expandable && isExpanded(node);
    return [
      { node, level, parent, position: index + 1, siblings: shown.length, expandable, expanded },
      ...(expanded ? flattenNodes(childrenOf(node), isExpanded, match, level + 1, node) : []),
    ];
  });
}

/** 最末一级的项。还没读取下级的，也算到它为止 */
function leavesOf(node: TreeNode): TreeNode[] {
  return node.children?.length ? node.children.flatMap(leavesOf) : [node];
}

/**
 * 每一项勾没勾。checked 里写的是上级时，它的下级都算勾上：
 * 勾选一个还没读取下级的部门，读出来以后里面的人也都是勾上的
 */
export function checkStates(
  nodes: readonly TreeNode[],
  checked: readonly string[],
): Map<string, TreeCheck> {
  const wanted = new Set(checked);
  const states = new Map<string, TreeCheck>();
  const visit = (node: TreeNode, inherited: boolean): TreeCheck => {
    const own = inherited || wanted.has(node.value);
    const below = childrenOf(node).map((child) => visit(child, own));
    const state =
      below.length === 0
        ? own
          ? "on"
          : "off"
        : below.every((item) => item === "on")
          ? "on"
          : below.every((item) => item === "off")
            ? "off"
            : "mixed";
    states.set(node.value, state);
    return state;
  };
  for (const node of nodes) visit(node, false);
  return states;
}

/** 勾上的最末一级，顺序和树里一样。树里找不到的值留在最后，不悄悄丢掉 */
function checkedLeaves(nodes: readonly TreeNode[], checked: readonly string[]) {
  const states = checkStates(nodes, checked);
  const leaves = nodes.flatMap(leavesOf).filter(({ value }) => states.get(value) === "on");
  return [...leaves.map(({ value }) => value), ...checked.filter((value) => !states.has(value))];
}

/**
 * 点一下某一项以后，勾上的是哪些，只写最末一级。
 * 点上级等于点它下面所有能选的；不能选的保持原样
 */
export function toggleCheck(
  nodes: readonly TreeNode[],
  checked: readonly string[],
  node: TreeNode,
): string[] {
  const now = checkedLeaves(nodes, checked);
  const own = leavesOf(node)
    .filter((leaf) => leaf === node || !leaf.disabled)
    .map(({ value }) => value);
  const before = new Set(now);
  if (own.every((value) => before.has(value))) {
    const removed = new Set(own);
    return now.filter((value) => !removed.has(value));
  }
  return checkedLeaves(nodes, [...now, ...own]);
}

/** 去掉所有能去掉的。不能选的、树里找不到的保持原样 */
export function clearChecks(nodes: readonly TreeNode[], checked: readonly string[]): string[] {
  const free = new Set(
    nodes
      .flatMap(leavesOf)
      .filter(({ disabled }) => !disabled)
      .map(({ value }) => value),
  );
  return checkedLeaves(nodes, checked).filter((value) => !free.has(value));
}

/** 勾上了几个最末一级，树里找不到的不算 */
export function countChecked(nodes: readonly TreeNode[], checked: readonly string[]): number {
  const states = checkStates(nodes, checked);
  return nodes.flatMap(leavesOf).filter(({ value }) => states.get(value) === "on").length;
}

/** 用最少的几项说清楚勾了哪些：整个部门都勾上时，只写这个部门 */
export function checkedTops(nodes: readonly TreeNode[], checked: readonly string[]): TreeNode[] {
  const states = checkStates(nodes, checked);
  const visit = (node: TreeNode): TreeNode[] => {
    const state = states.get(node.value);
    if (state === "on") return [node];
    return state === "mixed" ? childrenOf(node).flatMap(visit) : [];
  };
  return nodes.flatMap(visit);
}

/** 能不能去掉这一项的勾：下面全是不能选的，就去不掉 */
export const canUncheck = (node: TreeNode) => leavesOf(node).some(({ disabled }) => !disabled);
