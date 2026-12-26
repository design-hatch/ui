import assert from "node:assert/strict";
import { test } from "node:test";
import {
  changesOf,
  type Content,
  formatAmount,
} from "../apps/showcase-admin/src/layouts/content.ts";
import {
  applyQuery,
  conditionCount,
  type ContentFilter,
  describeRule,
  endsOf,
  hiddenColumns,
  isFiltered,
  isReversed,
  listTime,
  matches,
  nameList,
  neighbours,
  NO_FILTER,
  pageAt,
  panelCount,
  pickedOf,
  type Rule,
  rangeOf,
  rulesElsewhere,
  sameSettings,
  shortTime,
  sorted,
  timeAgo,
  toQuery,
  totalOf,
  withEnds,
  withoutRule,
  withPicked,
  withRange,
} from "../apps/showcase-admin/src/layouts/content-filter.ts";

const REPORT = {
  id: "A-1024",
  name: "季度经营报表",
  status: "启用",
  department: "产品部",
  amount: 12800,
  updated: "2026-12-23 14:30",
  remark: "",
};
const MANUAL = {
  id: "A-99",
  name: "新人入职手册",
  status: "停用",
  department: "运营部",
  amount: 3260,
  updated: "2026-11-24 00:05",
  remark: "入职当天发放",
};

let count = 0;
const rule = (field: string, operator: string, value: unknown = null): Rule => ({
  id: `r${(count += 1)}`,
  field,
  operator,
  value,
});
const all = (...rules: Rule[]): ContentFilter => ({ ...NO_FILTER, rules });
const any = (...rules: Rule[]): ContentFilter => ({ ...NO_FILTER, any: rules });
const hits = (filter: ContentFilter) =>
  [REPORT, MANUAL].filter((item) => matches(item, filter)).map(({ id }) => id);

test("没有条件时全都在", () => {
  assert.deepEqual(hits(NO_FILTER), ["A-1024", "A-99"]);
  assert.equal(isFiltered(NO_FILTER), false);
});

test("关键词搜名称和编号，不分大小写，前后的空格不算", () => {
  assert.deepEqual(hits({ ...NO_FILTER, keyword: " 报表 " }), ["A-1024"]);
  assert.deepEqual(hits({ ...NO_FILTER, keyword: "a-99" }), ["A-99"]);
});

test("各种关系符", () => {
  const cases: [Rule, string[]][] = [
    [rule("status", "in", ["启用", "停用"]), ["A-1024", "A-99"]],
    [rule("status", "notIn", ["启用"]), ["A-99"]],
    [rule("name", "contains", "报表"), ["A-1024"]],
    [rule("name", "notContains", "报表"), ["A-99"]],
    [rule("name", "equals", "新人入职手册"), ["A-99"]],
    [rule("name", "notEquals", "新人入职手册"), ["A-1024"]],
    [rule("amount", "equals", 3260), ["A-99"]],
    [rule("amount", "greater", 3260), ["A-1024"]],
    [rule("amount", "greaterOrEqual", 3260), ["A-1024", "A-99"]],
    [rule("amount", "less", 3260), []],
    [rule("amount", "lessOrEqual", 3260), ["A-99"]],
    [rule("amount", "between", { from: 3260, to: 5000 }), ["A-99"]],
    [rule("remark", "empty"), ["A-1024"]],
    [rule("remark", "notEmpty"), ["A-99"]],
  ];
  for (const [one, expected] of cases)
    assert.deepEqual(hits(all(one)), expected, `${one.field} ${one.operator}`);
});

test("没有值的只满足“为空”和“不”开头的几个", () => {
  const blank = { id: "A-1", name: "合同模板" };
  const meets = (operator: string, value?: unknown) =>
    matches(blank, all(rule("remark", operator, value)));
  assert.equal(meets("empty"), true);
  assert.equal(meets("notContains", "第"), true);
  assert.equal(meets("notEquals", "第"), true);
  assert.equal(meets("contains", ""), false);
  assert.equal(meets("before", "2026-12-23"), false);
  assert.equal(meets("less", 5), false);
});

test("时间只比到条件写到的那一天，头尾两天都算", () => {
  const cases: [string, unknown, string[]][] = [
    ["equals", "2026-12-23", ["A-1024"]],
    ["notEquals", "2026-12-23", ["A-99"]],
    ["before", "2026-12-23", ["A-99"]],
    ["notAfter", "2026-12-23", ["A-1024", "A-99"]],
    ["after", "2026-11-24", ["A-1024"]],
    ["notBefore", "2026-11-24", ["A-1024", "A-99"]],
    ["between", { from: "2026-11-24", to: "2026-12-23" }, ["A-1024", "A-99"]],
    ["between", { from: "2026-11-25", to: "2026-12-22" }, []],
  ];
  for (const [operator, value, expected] of cases)
    assert.deepEqual(hits(all(rule("updated", operator, value))), expected, operator);
});

test("每一条都要满足，“任一满足”的一组合起来算一条", () => {
  const group = [rule("name", "contains", "手册"), rule("amount", "greater", 10000)];
  assert.deepEqual(hits(any(...group)), ["A-1024", "A-99"]);
  assert.deepEqual(hits(all(...group)), []);
  assert.deepEqual(hits({ ...any(...group), rules: [rule("status", "in", ["停用"])] }), ["A-99"]);
});

test("选择框和条件栏是同一份：选了加一条，再选原地换，清空去掉", () => {
  const one = withPicked(NO_FILTER, "status", ["启用"]);
  const two = withPicked(one, "department", ["产品部"]);
  const three = withPicked(two, "status", ["启用", "停用"]);
  assert.deepEqual(pickedOf(three, "status"), ["启用", "停用"]);
  assert.deepEqual(
    three.rules.map(({ field }) => field),
    ["status", "department"],
  );
  assert.equal(new Set(three.rules.map(({ id }) => id)).size, 2);
  assert.deepEqual(pickedOf(withPicked(three, "status", []), "status"), []);
  assert.deepEqual(pickedOf(withoutRule(three, three.rules[0]?.id ?? ""), "status"), []);
  // “不属于”不是选择框能写出来的
  assert.deepEqual(pickedOf(all(rule("status", "notIn", ["启用"])), "status"), []);
});

test("日期框也是一条“介于”", () => {
  const range = { from: "2026-11-24", to: "2026-12-23" };
  const filter = withRange(NO_FILTER, "updated", range);
  assert.deepEqual(rangeOf(filter, "updated"), range);
  assert.deepEqual(withRange(filter, "updated", null).rules, []);
});

test("手机的筛选页：开始和结束各写各的，两头都写是一条“介于”", () => {
  const none = { from: null, to: null };
  assert.deepEqual(endsOf(NO_FILTER, "updated"), none);

  const from = withEnds(NO_FILTER, "updated", { from: "2026-12-01", to: null });
  assert.deepEqual(from.rules, [
    { id: "1", field: "updated", operator: "notBefore", value: "2026-12-01" },
  ]);
  assert.deepEqual(endsOf(from, "updated"), { from: "2026-12-01", to: null });
  assert.ok(matches(REPORT, from) && !matches(MANUAL, from));

  const both = withEnds(from, "updated", { from: "2026-12-01", to: "2026-12-23" });
  assert.equal(both.rules.length, 1);
  assert.deepEqual(rangeOf(both, "updated"), { from: "2026-12-01", to: "2026-12-23" });
  assert.deepEqual(endsOf(both, "updated"), { from: "2026-12-01", to: "2026-12-23" });

  const to = withEnds(both, "updated", { from: null, to: "2026-12-01" });
  assert.equal(to.rules[0]?.operator, "notAfter");
  assert.ok(!matches(REPORT, to) && matches(MANUAL, to));
  assert.deepEqual(withEnds(to, "updated", none).rules, []);
});

test("手机的筛选页：金额写 0 也算写了，写反了要说", () => {
  const free = withEnds(NO_FILTER, "amount", { from: 0, to: null });
  assert.equal(free.rules[0]?.operator, "greaterOrEqual");
  assert.deepEqual(endsOf(free, "amount"), { from: 0, to: null });
  assert.ok(matches(REPORT, withEnds(NO_FILTER, "amount", { from: 12800, to: 12800 })));

  assert.ok(isReversed({ from: 100, to: 20 }));
  assert.ok(isReversed({ from: "2026-12-23", to: "2026-12-01" }));
  assert.ok(!isReversed({ from: 20, to: 20 }));
  assert.ok(!isReversed({ from: 100, to: null }));
});

test("手机的筛选页：改一头时留在原来的位置，两条一头的合成一条", () => {
  const filter = all(
    rule("amount", "lessOrEqual", 5000),
    rule("name", "contains", "报表"),
    rule("amount", "greaterOrEqual", 100),
  );
  assert.deepEqual(endsOf(filter, "amount"), { from: 100, to: 5000 });
  const next = withEnds(filter, "amount", { from: 200, to: 5000 });
  assert.deepEqual(
    next.rules.map(({ field, operator, value }) => [field, operator, value]),
    [
      ["amount", "between", { from: 200, to: 5000 }],
      ["name", "contains", "报表"],
    ],
  );
});

test("手机的筛选页：上面没有的条件列出来，改别的时不会丢", () => {
  const picked = ["status", "department", "owner"];
  const elsewhere = [
    rule("name", "contains", "报表"),
    // 选择框写不出“不属于”，第二条“介于”也没有框可以放
    rule("status", "notIn", ["停用"]),
    rule("amount", "between", { from: 0, to: 9 }),
  ];
  const filter = all(
    rule("status", "in", ["启用"]),
    rule("updated", "notBefore", "2026-12-01"),
    rule("amount", "between", { from: 100, to: 200 }),
    ...elsewhere,
  );
  assert.deepEqual(rulesElsewhere(filter, picked), elsewhere);

  let next = withPicked(filter, "status", []);
  next = withEnds(next, "updated", { from: null, to: null });
  next = withEnds(next, "amount", { from: null, to: null });
  assert.deepEqual(
    next.rules.map(({ field, operator, value }) => ({ field, operator, value })),
    elsewhere.map(({ field, operator, value }) => ({ field, operator, value })),
  );
});

test("一共几个条件：“任一满足”的一组是一条，关键词不算", () => {
  const filter = { ...all(rule("status", "in", ["启用"])), keyword: "报表" };
  assert.equal(conditionCount(filter), 1);
  const some = [rule("name", "contains", "报表"), rule("name", "contains", "手册")];
  assert.equal(conditionCount({ ...filter, any: some }), 2);
});

test("藏起来的列：自己藏的在哪都藏着，平板上藏的能再打开", () => {
  assert.deepEqual(hiddenColumns(["owner"], [], []), ["owner"]);
  assert.deepEqual(hiddenColumns(["amount"], ["department", "amount"], []), [
    "amount",
    "department",
  ]);
  assert.deepEqual(hiddenColumns([], ["department", "amount"], ["amount"]), ["department"]);
  // 自己藏了的，平板上打开过也还是藏着
  assert.deepEqual(hiddenColumns(["amount"], ["amount"], ["amount"]), ["amount"]);
});

test("面板：没有“任一”的一组时列出全部条件，应用后整个换掉", () => {
  const filter = withPicked(NO_FILTER, "status", ["启用"]);
  assert.deepEqual(toQuery(filter), { match: "all", rules: filter.rules });
  const next = applyQuery(filter, { match: "all", rules: [rule("name", "contains", "报表")] });
  assert.deepEqual(
    next.rules.map(({ field }) => field),
    ["name"],
  );
});

test("面板：改成“任一满足”，这一组合成一条，外面的不动", () => {
  const group = [rule("name", "contains", "手册"), rule("amount", "greater", 10000)];
  const grouped = applyQuery(NO_FILTER, { match: "any", rules: group });
  assert.equal(grouped.any.length, 2);
  const both = withPicked(grouped, "status", ["启用"]);
  assert.equal(toQuery(both).match, "any");
  assert.equal(toQuery(both).rules.length, 2);
  // 去掉一条，剩一条时和“全部”是一回事
  const single = applyQuery(both, { match: "any", rules: both.any.slice(0, 1) });
  assert.deepEqual([single.rules.length, single.any.length], [2, 0]);
  const cleared = applyQuery(both, { match: "any", rules: [] });
  assert.deepEqual(pickedOf(cleared, "status"), ["启用"]);
  assert.equal(cleared.any.length, 0);
  // 再编号后两组之间也不重复
  assert.equal(new Set([...both.rules, ...both.any].map(({ id }) => id)).size, 3);
});

test("按钮上的数字：选择框写得出来的不写", () => {
  const isBasic = ({ operator }: Rule) => operator === "in";
  const basic = withPicked(NO_FILTER, "status", ["启用"]);
  assert.equal(panelCount(basic, isBasic), 0);
  assert.equal(
    panelCount({ ...basic, rules: [...basic.rules, rule("name", "contains", "报表")] }, isBasic),
    2,
  );
  assert.equal(
    panelCount({ ...basic, any: [rule("a", "in", []), rule("b", "in", [])] }, isBasic),
    2,
  );
});

test("条件写成文字", () => {
  const words = {
    operator: "",
    me: "张三",
    ranges: [{ label: "近 30 天", range: { from: "2026-11-24", to: "2026-12-23" } }],
  };
  const text = (operator: string, value: unknown, label = "") =>
    describeRule(rule("x", operator, value), { ...words, operator: label });
  assert.equal(text("in", ["启用", "停用"]), "启用、停用");
  assert.equal(text("in", ["设计", "研发", "a", "b", "c"]), "设计、研发等 5 个");
  assert.equal(text("in", ["张三"]), "我");
  assert.equal(text("notIn", ["启用"], "不属于"), "不属于 启用");
  assert.equal(text("before", "2026-12-23", "早于"), "早于 2026-12-23");
  assert.equal(text("contains", "报表", "包含"), "包含“报表”");
  assert.equal(text("greater", 12800, "大于"), "大于 12,800");
  assert.equal(text("empty", null, "为空"), "为空");
  assert.equal(text("between", { from: "2026-11-24", to: "2026-12-23" }), "近 30 天");
  assert.equal(
    text("between", { from: "2026-11-25", to: "2026-12-23" }),
    "2026-11-25 至 2026-12-23",
  );
  assert.equal(nameList([]), "");
});

test("视图改没改过：条件和勾选的先后不算，排序和藏起来的列算", () => {
  const status = rule("status", "in", ["启用", "停用"]);
  const name = rule("name", "contains", "报表");
  const settings = { filter: all(status, name) };
  assert.equal(
    sameSettings(settings, {
      filter: all(name, { ...status, id: "另一个", value: ["停用", "启用"] }),
    }),
    true,
  );
  assert.equal(sameSettings(settings, { filter: any(status, name) }), false);
  assert.equal(
    sameSettings(settings, { ...settings, sort: { key: "name", direction: "asc" } }),
    false,
  );
  assert.equal(sameSettings(settings, { ...settings, hidden: ["amount"] }), false);
  assert.equal(sameSettings(settings, { ...settings, hidden: [] }), true);
});

test("排序：编号按数字大小，没有排序时原样返回", () => {
  const rows = [MANUAL, REPORT];
  const ids = (key: string, direction: "asc" | "desc") =>
    sorted(rows, { key, direction }).map(({ id }) => id);
  assert.deepEqual(ids("id", "desc"), ["A-1024", "A-99"]);
  assert.deepEqual(ids("amount", "asc"), ["A-99", "A-1024"]);
  assert.equal(sorted(rows, undefined), rows);
});

test("合计带小数也准", () => {
  assert.equal(totalOf([{ amount: 0.1 }, { amount: 0.2 }], "amount"), 0.3);
  assert.equal(totalOf([] as { amount: number }[], "amount"), 0);
});

test("前后一条到头了是空的，知道它在第几页", () => {
  const rows = [REPORT, MANUAL];
  assert.deepEqual(neighbours(rows, "A-1024"), { index: 0, previous: undefined, next: MANUAL });
  assert.deepEqual(neighbours(rows, "A-99"), { index: 1, previous: REPORT, next: undefined });
  assert.deepEqual(neighbours(rows, "没有"), { index: -1, previous: undefined, next: undefined });
  // 停用以后不在结果里了，从原来第 1 条的位置接着走
  assert.deepEqual(neighbours([MANUAL], "A-1024", 0), {
    index: -1,
    previous: undefined,
    next: MANUAL,
  });
  assert.deepEqual(neighbours([REPORT], "A-99", 1), {
    index: -1,
    previous: REPORT,
    next: undefined,
  });
  assert.deepEqual([pageAt(0, 20), pageAt(19, 20), pageAt(20, 20)], [1, 1, 2]);
});

test("离现在多久", () => {
  const now = "2026-12-23 16:30";
  const cases: [string, string][] = [
    ["2026-12-23 16:30", "刚刚"],
    ["2026-12-23 15:58", "32 分钟前"],
    ["2026-12-23 14:30", "2 小时前"],
    ["2026-12-23 11:08", "5 小时前"],
    ["2026-12-22 18:42", "昨天 18:42"],
    ["2026-12-19 10:02", "12-19"],
    ["2025-12-19 10:02", "2025-12-19"],
  ];
  for (const [time, text] of cases) assert.equal(timeAgo(time, now), text);
});

test("操作记录的时间", () => {
  const now = "2026-12-23 16:30";
  assert.equal(shortTime("2026-12-23 14:30", now), "14:30");
  assert.equal(shortTime("2026-12-01 09:20", now), "12-01");
  assert.equal(shortTime("2025-12-01 09:20", now), "2025-12-01");
});

test("短列表上的时间", () => {
  const now = "2026-12-23 16:30";
  assert.equal(listTime("2026-12-23 14:30", now), "14:30");
  assert.equal(listTime("2026-12-22 18:42", now), "昨天 18:42");
  assert.equal(listTime("2026-12-21 10:00", now), "12-21");
});

test("改了哪几个字段", () => {
  const before: Content = {
    ...REPORT,
    status: "启用",
    kind: "报表",
    owner: "张三",
    quantity: 128,
    progress: 100,
    created: "2026-12-01 09:20",
  };
  assert.deepEqual(changesOf(before, { ...before, remark: undefined }), []);
  assert.deepEqual(changesOf(before, { ...before, amount: 9600, remark: "还差一张表" }), [
    { field: "金额", from: formatAmount(REPORT.amount), to: "9,600.00" },
    { field: "备注", from: undefined, to: "还差一张表" },
  ]);
});
