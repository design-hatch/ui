import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addRule,
  filledRules,
  type FilterField,
  type FilterInput,
  type FilterRule,
} from "../packages/admin/src/common/filter-rules.ts";
import { changeField, changeOperator } from "../packages/admin/src/parts/change-rule.ts";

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

test("选项里没有了的不生效，几个里去掉的只是没有了的", () => {
  const known = (value: unknown) => (value as string[]).filter((item) => item !== "gone");
  const many: FilterInput = {
    kind: "multi",
    isFilled: (value) => known(value).length > 0,
    accepts: (value) => known(value).length === (value as string[]).length,
    clean: known,
    render: () => null,
  };
  const fields: FilterField[] = [
    {
      key: "team",
      label: "部门",
      operators: [
        { key: "in", label: "属于", input: many },
        { key: "notIn", label: "不属于", input: many },
      ],
    },
  ];
  const values = (value: string[]) =>
    filledRules(fields, { match: "all", rules: [rule("team", "in", value)] }).rules.map(
      (item) => item.value,
    );
  assert.deepEqual(values(["gone"]), []);
  assert.deepEqual(values(["a", "gone"]), [["a"]]);
  // 同一个控件只换关系符，选好的不清掉
  const next = changeOperator(fields, rule("team", "in", ["a", "gone"]), "notIn");
  assert.deepEqual(next.value, ["a", "gone"]);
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
