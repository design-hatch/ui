import assert from "node:assert/strict";
import { test } from "node:test";
import {
  canGrant,
  copyName,
  countChanges,
  grant,
  isGranted,
  type Permissions,
  removeRole,
  type Role,
  roleNameError,
} from "../apps/showcase-admin/src/layouts/role-rules.ts";

const EDITOR: Permissions = {
  grants: { contents: ["view", "create", "export"], people: ["view"] },
  scope: "department",
};
const MODULES = [
  { id: "contents", name: "内容" },
  { id: "people", name: "成员" },
  { id: "logs", name: "操作日志" },
];
const role = (name: string): Role => ({ id: name, name, permissions: EDITOR });

test("没有查看权限时，后面几项不能勾", () => {
  assert.equal(canGrant(EDITOR, "logs", "view"), true);
  assert.equal(canGrant(EDITOR, "logs", "edit"), false);
  assert.equal(canGrant(EDITOR, "people", "edit"), true);
  // 就算点到了也不算数
  assert.equal(grant(EDITOR, "logs", "edit", true), EDITOR);
});

test("去掉查看时，这个模块后面几项一起去掉，别的模块不动", () => {
  const next = grant(EDITOR, "contents", "view", false);
  assert.deepEqual(next.grants, { contents: [], people: ["view"] });
  // 再勾上查看，原来的几项不会自己回来
  assert.deepEqual(grant(next, "contents", "view", true).grants.contents, ["view"]);
});

test("勾上、去掉一项，按表头的先后存，原来的不改", () => {
  const next = grant(EDITOR, "contents", "edit", true);
  assert.deepEqual(next.grants.contents, ["view", "create", "edit", "export"]);
  assert.equal(isGranted(EDITOR, "contents", "edit"), false);
  assert.deepEqual(grant(next, "contents", "create", false).grants.contents, [
    "view",
    "edit",
    "export",
  ]);
});

test("改了几处：改回来就不算，数据范围算一处", () => {
  assert.equal(countChanges(MODULES, EDITOR, EDITOR), 0);
  const seen = grant(EDITOR, "logs", "view", true);
  assert.equal(countChanges(MODULES, EDITOR, seen), 1);
  assert.equal(countChanges(MODULES, EDITOR, grant(seen, "logs", "view", false)), 0);
  assert.equal(countChanges(MODULES, EDITOR, { ...seen, scope: "all" }), 2);
  assert.equal(countChanges(MODULES, EDITOR, grant(EDITOR, "contents", "view", false)), 3);
});

test("角色的名称：不能空、不能重名、不能太长", () => {
  const roles = [role("编辑者")];
  assert.equal(roleNameError(roles, " "), "请输入角色名称");
  assert.match(roleNameError(roles, " 编辑者 ") ?? "", /已经有“编辑者”/);
  assert.match(roleNameError(roles, "长".repeat(21)) ?? "", /最多 20 个字/);
  assert.equal(roleNameError(roles, "实习编辑"), undefined);
});

test("复制出来的名称不会重复，也不会太长", () => {
  assert.equal(copyName([role("编辑者")], "编辑者"), "编辑者 副本");
  assert.equal(copyName([role("编辑者"), role("编辑者 副本")], "编辑者"), "编辑者 副本 2");
  const long = copyName([], "长".repeat(20));
  assert.equal(Array.from(long).length, 20);
  assert.equal(roleNameError([], long), undefined);
});

test("删掉角色：在用的人并到换成的角色里，接着看它", () => {
  const roles = [role("管理员"), role("编辑者"), role("审核员")];
  const [admin, editor, reviewer] = roles as [Role, Role, Role];
  const users = { 管理员: 3, 编辑者: 46, 审核员: 3 };
  const left = removeRole(roles, users, reviewer, editor);
  assert.deepEqual(left.roles, [admin, editor]);
  assert.deepEqual(left.users, { 管理员: 3, 编辑者: 49 });
  assert.equal(left.next, editor);
  assert.equal(left.moved, 3);
  assert.equal(users.编辑者, 46);
});

test("删掉没有人在用的角色：接着看补上来的那一个，删的是最后一个就看前一个", () => {
  const roles = [role("管理员"), role("编辑者"), role("实习编辑")];
  const [admin, editor, intern] = roles as [Role, Role, Role];
  assert.equal(removeRole(roles, { 管理员: 3 }, editor, undefined).next, intern);
  const last = removeRole(roles, { 管理员: 3 }, intern, undefined);
  assert.equal(last.next, editor);
  assert.deepEqual(last.roles, [admin, editor]);
  assert.deepEqual(last.users, { 管理员: 3 });
});
