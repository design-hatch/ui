import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addRule,
  changeField,
  changeOperator,
  filledRules,
  type FilterField,
  type FilterInput,
  type FilterRule,
} from "../registry/admin/ui/filter-rules.ts";

const text: FilterInput = {
  kind: "text",
  isFilled: (value) => typeof value === "string" && value !== "",
  render: () => null,
};
const pick = (options: string[]): FilterInput => ({
  kind: "select",
  isFilled: (value) => typeof value === "string",
  accepts: (value) => options.includes(value as string),
  render: () => null,
});
const FIELDS: FilterField[] = [
  {
    key: "name",
    label: "名称",
    operators: [
      { key: "contains", label: "包含", input: text },
      { key: "equals", label: "等于", input: text },
    ],
  },
  {
    key: "note",
    label: "备注",
    operators: [
      { key: "equals", label: "等于", input: text },
      { key: "empty", label: "为空" },
    ],
  },
  {
    key: "status",
    label: "状态",
    operators: [{ key: "equals", label: "等于", input: pick(["on", "off"]) }],
  },
  {
    key: "kind",
    label: "类型",
    operators: [{ key: "equals", label: "等于", input: pick(["on", "other"]) }],
  },
];
const rule = (field: string, operator: string, value: unknown): FilterRule => ({
  id: "1",
  field,
  operator,
  value,
});

test("没填完的条件不生效，也不拦住别的", () => {
  const rules = [
    rule("name", "contains", null),
    rule("name", "contains", "周报"),
    rule("note", "empty", null),
    rule("removed", "equals", "x"),
  ];
  const { match, rules: left } = filledRules(FIELDS, { match: "any", rules });
  assert.equal(match, "any");
  assert.deepEqual(left, [rules[1], rules[2]]);
});

test("换字段时，合适的关系符和值留着，不合适的清掉", () => {
  assert.deepEqual(
    changeField(FIELDS, rule("name", "equals", "周报"), "note"),
    rule("note", "equals", "周报"),
  );
  // 新字段没有“包含”，换成它的第一个
  assert.deepEqual(
    changeField(FIELDS, rule("name", "contains", "周报"), "note"),
    rule("note", "equals", "周报"),
  );
  // 文字不能当成选项
  assert.deepEqual(
    changeField(FIELDS, rule("name", "equals", "on"), "status"),
    rule("status", "equals", null),
  );
  // 新字段的选项里有没有
  assert.equal(changeField(FIELDS, rule("status", "equals", "on"), "kind").value, "on");
  assert.equal(changeField(FIELDS, rule("status", "equals", "off"), "kind").value, null);
});

test("换成不用填值的关系符，值也清掉", () => {
  assert.deepEqual(
    changeOperator(FIELDS, rule("note", "equals", "周报"), "empty"),
    rule("note", "empty", null),
  );
});

test("新加的用第一个字段，编号不和别的重复", () => {
  const rules = addRule(FIELDS, [
    { ...rule("name", "equals", "a"), id: "2" },
    { ...rule("name", "equals", "b"), id: "3" },
  ]);
  assert.deepEqual(rules[2], { id: "4", field: "name", operator: "contains", value: null });
  assert.equal(new Set(rules.map(({ id }) => id)).size, 3);
  assert.deepEqual(addRule([], []), []);
});
