import type { ComponentType } from "react";

export type TreeNode = {
  /** 整棵树里不能重复 */
  key: string;
  /** 文件带后缀写 */
  label: string;
  /** 不传时文件夹用文件夹图标，别的按后缀选 */
  icon?: ComponentType<{ size?: number | string; className?: string }>;
  /** 是文件夹：能把别的拖进来，改名时整个名称都能改。有 children 或 lazy 的不用写，都算 */
  folder?: boolean;
  /** 不能选，有下级的还能展开 */
  disabled?: boolean;
  children?: readonly TreeNode[];
  /** 有下级，展开时才去取，见 Tree 的 onLoad。取到以后放进 children */
  lazy?: boolean;
};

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

/** 能放东西进去的 */
export const isFolder = ({ folder, children, lazy }: TreeNode) =>
  folder ?? (children !== undefined || lazy === true);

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

/** 按 key 找到一项和它的上级 */
export function findTreeNode(nodes: readonly TreeNode[], key: string) {
  let found: { node: TreeNode; parents: readonly TreeNode[] } | undefined;
  walkTree(nodes, (node, parents) => {
    if (node.key === key) found ??= { node, parents };
  });
  return found;
}

/** 要展开哪些，才看得到这几项 */
export function parentsOf(nodes: readonly TreeNode[], keys: Iterable<string>): string[] {
  const wanted = new Set(keys);
  const open = new Set<string>();
  walkTree(nodes, (node, parents) => {
    if (wanted.has(node.key)) for (const parent of parents) open.add(parent.key);
  });
  return [...open];
}

/** 看得到的每一行，从上到下 */
export function flattenNodes(
  nodes: readonly TreeNode[],
  expanded: ReadonlySet<string>,
  level = 0,
  parent?: TreeNode,
): TreeRow[] {
  const rows: TreeRow[] = [];
  nodes.forEach((node, index) => {
    const { children, lazy, key } = node;
    const expandable = (children?.length ?? 0) > 0 || (lazy === true && !children);
    const open = expandable && expanded.has(key);
    rows.push({
      node,
      level,
      parent,
      position: index + 1,
      siblings: nodes.length,
      expandable,
      expanded: open,
    });
    // 一行一行接上去：一次展开几千个时，push(...rows) 会超过参数个数的上限
    if (open && children)
      for (const row of flattenNodes(children, expanded, level + 1, node)) rows.push(row);
  });
  return rows;
}

/** 能不能把这几项放进 folder：不能放进自己、自己的下级，也不能全都本来就在里面 */
export function canMoveInto(
  nodes: readonly TreeNode[],
  dragged: readonly string[],
  folder: string,
): boolean {
  const target = findTreeNode(nodes, folder);
  if (!target || target.node.disabled || !isFolder(target.node)) return false;
  const moved = new Set(dragged);
  if (moved.has(folder) || target.parents.some(({ key }) => moved.has(key))) return false;
  const inside = new Set(target.node.children?.map(({ key }) => key));
  return dragged.some((key) => !inside.has(key));
}
