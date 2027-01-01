import assert from "node:assert/strict";
import { test } from "node:test";
import {
  checkedTops,
  checkStates,
  clearChecks,
  countChecked,
  flattenNodes,
  matchTree,
  parentsOf,
  toggleCheck,
  type TreeNode,
} from "../packages/admin/src/parts/tree-data.ts";

const DESIGN: TreeNode = { value: "design", label: "设计组" };
const DEV: TreeNode = { value: "dev", label: "研发组" };
const PRODUCT: TreeNode = { value: "product", label: "产品部", children: [DESIGN, DEV] };
const LOCKED: TreeNode = { value: "locked", label: "归档组", disabled: true };
const OPEN: TreeNode = { value: "open", label: "客服组" };
const SERVICE: TreeNode = { value: "service", label: "服务部", children: [LOCKED, OPEN] };
const LAZY: TreeNode = { value: "lazy", label: "分公司", lazy: true };
const TREE: TreeNode[] = [{ value: "hq", label: "总部", children: [PRODUCT, SERVICE] }, LAZY];

test("勾选下级，上级跟着变成半选、全选", () => {
  const one = checkStates(TREE, ["design"]);
  assert.equal(one.get("product"), "mixed");
  assert.equal(one.get("hq"), "mixed");
  assert.equal(one.get("service"), "off");
  assert.equal(checkStates(TREE, ["design", "dev"]).get("product"), "on");
});

test("点上级是它下面能选的都勾上，再点一次都去掉", () => {
  assert.deepEqual(toggleCheck(TREE, ["design"], PRODUCT), ["design", "dev"]);
  assert.deepEqual(toggleCheck(TREE, ["design", "dev"], PRODUCT), []);
});

test("不能选的保持原样", () => {
  assert.deepEqual(toggleCheck(TREE, [], SERVICE), ["open"]);
  assert.deepEqual(toggleCheck(TREE, ["locked", "open"], SERVICE), ["locked"]);
  assert.deepEqual(clearChecks(TREE, ["design", "locked"]), ["locked"]);
});

test("勾了还没读取的一项，读出来以后下级都是勾上的", () => {
  const loaded = [{ ...LAZY, lazy: false, children: [DESIGN, DEV] }];
  assert.deepEqual(toggleCheck(TREE, [], LAZY), ["lazy"]);
  assert.equal(checkStates(loaded, ["lazy"]).get("design"), "on");
  assert.deepEqual(toggleCheck(loaded, ["lazy"], DESIGN), ["dev"]);
});

test("树里找不到的值不会丢", () => {
  assert.deepEqual(toggleCheck(TREE, ["gone"], DESIGN), ["design", "gone"]);
  assert.deepEqual(clearChecks(TREE, ["design", "gone"]), ["gone"]);
  assert.equal(countChecked(TREE, ["product", "gone"]), 2);
});

test("整个部门都勾上时只写部门", () => {
  const labels = checkedTops(TREE, ["design", "dev", "open"]).map(({ label }) => label);
  assert.deepEqual(labels, ["产品部", "客服组"]);
});

test("搜索露出找到的和它的上级、下级", () => {
  const rows = (query: string) => {
    const match = matchTree(TREE, query);
    return flattenNodes(TREE, ({ value }) => match?.open.has(value) ?? true, match).map(
      ({ node, level }) => `${level}${node.label}`,
    );
  };
  assert.deepEqual(rows("设计"), ["0总部", "1产品部", "2设计组"]);
  assert.deepEqual(rows("产品"), ["0总部", "1产品部"]);
  assert.deepEqual(rows("没有"), []);
  assert.equal(matchTree(TREE, "  "), null);
});

test("要看到某一项，需要展开它的上级", () => {
  assert.deepEqual(parentsOf(TREE, ["design"]), ["hq", "product"]);
});
