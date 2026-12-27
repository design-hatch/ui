import { TreeItem, type TreeItemProps } from "@/components/ui/parts/tree-item";
import type { TreeNode, TreeRow } from "@/components/ui/parts/tree-data";
import { Row } from "../row";

const treeRow = (node: TreeNode, expanded = false): TreeRow => ({
  node,
  level: 0,
  parent: undefined,
  position: 1,
  siblings: 1,
  expandable: node.children !== undefined,
  expanded,
});

const TREE_LEAF: TreeNode = { key: "leaf", label: "文档.md" };
const TREE_FOLDER: TreeNode = { key: "folder", label: "文件夹", children: [] };

const TREE_STATES: [string, Partial<TreeItemProps>][] = [
  ["默认", {}],
  ["选中", { selected: true }],
  ["拖入", { dropping: true }],
  ["已剪切", { cut: true }],
  ["加载中", { loading: true }],
  ["没加载出来", { failed: true }],
];

export function TreeDemo() {
  return (
    <>
      {TREE_STATES.map(([label, state]) => (
        <Row key={label} label={label}>
          {[treeRow(TREE_FOLDER), treeRow(TREE_FOLDER, true), treeRow(TREE_LEAF)].map((row, at) => (
            <div key={at} className="w-52 rounded-ui-lg bg-ui-bg-surface p-2">
              <TreeItem row={row} {...state} tabIndex={0} />
            </div>
          ))}
        </Row>
      ))}
      <Row label="禁用">
        {[TREE_FOLDER, TREE_LEAF].map((node) => (
          <div key={node.key} className="w-52 rounded-ui-lg bg-ui-bg-surface p-2">
            <TreeItem row={treeRow({ ...node, disabled: true })} />
          </div>
        ))}
      </Row>
    </>
  );
}
