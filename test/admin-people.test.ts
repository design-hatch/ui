import assert from "node:assert/strict";
import { test } from "node:test";
import { emailError } from "../apps/showcase-admin/src/layouts/email.ts";
import {
  canInvite,
  inviteError,
  leavingError,
  matchesFilter,
  NO_FILTER,
  type OrgPerson,
  tidyEmails,
} from "../apps/showcase-admin/src/layouts/people.ts";

const person = (id: string, patch: Partial<OrgPerson> = {}): OrgPerson => ({
  id,
  name: id,
  email: `${id}@example.com`,
  department: "产品部",
  role: "编辑者",
  state: "启用",
  ...patch,
});
const ADMIN = { role: "管理员" };
const NOBODY: ReadonlySet<string> = new Set();
const stop = (people: OrgPerson[], ids: string[], leaving = NOBODY) =>
  leavingError(
    people,
    people.filter(({ id }) => ids.includes(id)),
    { me: "me", verb: "停用", leaving },
  );

test("不能停用自己，就算还有别的管理员", () => {
  assert.match(stop([person("me", ADMIN), person("a", ADMIN)], ["me"]) ?? "", /不能停用自己/);
  assert.match(stop([person("me", ADMIN), person("a")], ["a", "me"]) ?? "", /不能停用自己/);
});

test("至少留一位能登录的管理员", () => {
  const people = [person("me"), person("a", ADMIN), person("b", ADMIN), person("c")];
  assert.equal(stop(people, ["a"]), undefined);
  assert.match(stop(people, ["a", "b"]) ?? "", /至少要留一位管理员/);
  // 停用的、还没加入的管理员管不了事，不能算
  const others = [
    person("a", ADMIN),
    person("b", { ...ADMIN, state: "停用" }),
    person("c", { ...ADMIN, state: "待加入" }),
  ];
  assert.match(stop(others, ["a"]) ?? "", /至少要留一位管理员/);
});

test("正在停用、还没回来的管理员不算留着的", () => {
  const people = [person("a", ADMIN), person("b", ADMIN), person("c")];
  assert.match(stop(people, ["a"], new Set(["b"])) ?? "", /至少要留一位管理员/);
  assert.equal(stop(people, ["c"], new Set(["a", "b"])), undefined);
});

test("筛选：标签、部门、角色、关键词同时算", () => {
  const people = [
    person("a", { role: "财务" }),
    person("b", { state: "停用" }),
    person("c", { state: "待加入", name: "" }),
    person("d", { department: "运营部" }),
  ];
  const find = (patch: Partial<typeof NO_FILTER>) =>
    people.filter((one) => matchesFilter(one, { ...NO_FILTER, ...patch })).map(({ id }) => id);
  assert.deepEqual(find({}), ["a", "b", "c", "d"]);
  assert.deepEqual(find({ show: "pending" }), ["c"]);
  assert.deepEqual(find({ show: "stopped" }), ["b"]);
  assert.deepEqual(find({ role: "财务" }), ["a"]);
  assert.deepEqual(find({ department: "产品部", keyword: " C@EX" }), ["c"]);
});

test("大小写不同的算同一个邮箱", () => {
  assert.deepEqual(tidyEmails(["Li@example.com", "li@example.com", "a@example.com"]), {
    emails: ["Li@example.com", "a@example.com"],
    repeated: ["li@example.com"],
  });
});

test("邀请：一次说一件，写清是哪个、怎么改", () => {
  const people = [person("a"), person("b", { state: "待加入" })];
  assert.equal(inviteError(people, ["new@example.com"]), undefined);
  assert.equal(inviteError(people, []), "请输入邮箱");
  assert.match(inviteError(people, ["new@example"]) ?? "", /“new@example”不完整/);
  assert.match(inviteError(people, ["x@", "y@", "a@example.com"]) ?? "", /有 2 个邮箱不完整/);
  assert.match(inviteError(people, ["A@example.com"]) ?? "", /已经是成员/);
  assert.match(inviteError(people, ["b@example.com"]) ?? "", /已经邀请过/);
  assert.match(inviteError(people, ["a@example.com", "b@example.com"]) ?? "", /有 2 位/);
  assert.equal(canInvite(people, "A@example.com"), false);
  assert.equal(canInvite(people, "new@example.com"), true);
});

test("一次最多 50 位", () => {
  const emails = Array.from({ length: 53 }, (_, index) => `new${index}@example.com`);
  assert.equal(inviteError([], emails.slice(0, 50)), undefined);
  assert.equal(inviteError([], emails), "一次最多邀请 50 位，请去掉 3 位");
});

test("邮箱：少了一截、几个写在一起、带着名字的都不算", () => {
  for (const good of ["a@example.com", " li.si+hr@mail.example.cn "])
    assert.equal(emailError(good), undefined, good);
  for (const bad of [
    "a@example",
    "a@b.com;c@d.com",
    "a@b.com、c@d.com",
    "李四<a@b.com>",
    "a b@c.com",
    "a@b.com.",
    '"a@b.com"',
  ])
    assert.match(emailError(bad) ?? "", /完整的邮箱地址/, bad);
});
