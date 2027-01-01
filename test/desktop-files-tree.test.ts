import assert from "node:assert/strict";
import { test } from "node:test";
import {
  canMoveInto,
  findTreeNode,
  flattenNodes,
  isFolder,
  parentsOf,
  type TreeNode,
} from "../packages/desktop/src/parts/tree-data.ts";

const TREE: TreeNode[] = [
  {
    key: "project",
    label: "项目资料",
    children: [
      {
        key: "notes",
        label: "会议记录",
        children: [
          { key: "first", label: "第一次会议.md" },
          { key: "second", label: "第二次会议.md" },
        ],
      },
      { key: "empty", label: "空文件夹", children: [] },
      { key: "readme", label: "说明.md" },
    ],
  },
  { key: "archive", label: "归档", lazy: true },
  { key: "locked", label: "只读", folder: true, disabled: true },
];
const shown = (...open: string[]) =>
  flattenNodes(TREE, new Set(open)).map(({ node, level }) => `${level} ${node.key}`);

test("只列看得到的，上级收起时下级不算", () => {
  assert.deepEqual(shown(), ["0 project", "0 archive", "0 locked"]);
  assert.deepEqual(shown("notes"), ["0 project", "0 archive", "0 locked"]);
  assert.deepEqual(shown("project", "notes"), [
    "0 project",
    "1 notes",
    "2 first",
    "2 second",
    "1 empty",
    "1 readme",
    "0 archive",
    "0 locked",
  ]);
});

test("没有下级的不能展开，还没取的能展开", () => {
  const rows = new Map(
    flattenNodes(TREE, new Set(["project", "empty", "archive"])).map((row) => [row.node.key, row]),
  );
  assert.equal(rows.get("empty")?.expandable, false);
  assert.equal(rows.get("empty")?.expanded, false);
  assert.equal(rows.get("archive")?.expanded, true);
  assert.equal(rows.get("readme")?.position, 3);
  assert.equal(rows.get("readme")?.siblings, 3);
});

test("空文件夹也是文件夹，写了 folder 的听它的", () => {
  const folder = (key: string) => {
    const found = findTreeNode(TREE, key);
    return found && isFolder(found.node);
  };
  assert.equal(folder("empty"), true);
  assert.equal(folder("archive"), true);
  assert.equal(folder("readme"), false);
  assert.equal(isFolder({ key: "group", label: "一组图层", folder: false, children: [] }), false);
});

test("要看到一项，得展开它的全部上级", () => {
  assert.deepEqual(parentsOf(TREE, ["first"]), ["project", "notes"]);
  assert.deepEqual(parentsOf(TREE, ["archive", "gone"]), []);
});

test("不能放进自己、自己的下级和原来的文件夹", () => {
  assert.equal(canMoveInto(TREE, ["project"], "project"), false);
  assert.equal(canMoveInto(TREE, ["project"], "notes"), false);
  assert.equal(canMoveInto(TREE, ["first"], "notes"), false);
  assert.equal(canMoveInto(TREE, ["first"], "readme"), false);
  assert.equal(canMoveInto(TREE, ["first"], "locked"), false);
  assert.equal(canMoveInto(TREE, ["first"], "gone"), false);
  assert.equal(canMoveInto(TREE, ["first"], "archive"), true);
  // 有一个是从别处来的，就能放
  assert.equal(canMoveInto(TREE, ["first", "readme"], "notes"), true);
  // 从系统里拖进来的、别的面板里的，树里找不到，也能放
  assert.equal(canMoveInto(TREE, ["elsewhere"], "notes"), true);
});

test("一次展开几万项不会出错", () => {
  const children = Array.from({ length: 200_000 }, (_, index) => ({
    key: `item-${index}`,
    label: `${index}`,
  }));
  assert.equal(
    flattenNodes([{ key: "big", label: "大", children }], new Set(["big"])).length,
    200_001,
  );
});
