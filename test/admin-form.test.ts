import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BRIEF_RULES,
  CONTENT_RULES,
  type ContentBrief,
  type ContentDetail,
  type ContentForm,
  DETAIL_RULES,
} from "../apps/showcase-admin/src/layouts/content-form.ts";
import {
  changeForm,
  checkForm,
  leaveField,
  markUnreadable,
  startForm,
  wrongKeys,
} from "../apps/showcase-admin/src/layouts/form-check.ts";

const FILLED: ContentForm = {
  name: "季度经营报表",
  category: "经营分析",
  owner: "张三",
  note: "",
  start: "2026-12-24",
  end: "2027-03-31",
  scope: "all",
  members: [],
  comments: true,
};
const EMPTY: ContentForm = {
  ...FILLED,
  name: "",
  category: null,
  owner: null,
  start: null,
  end: null,
  scope: null,
};
const start = (patch: Partial<ContentForm> = {}) => startForm({ ...FILLED, ...patch });

test("填好的没有错误", () => {
  const state = checkForm(start(), CONTENT_RULES);
  assert.deepEqual(state.errors, {});
  assert.equal(state.summary, false);
});

test("提交时检查全部，按页面上的先后排", () => {
  const state = checkForm(startForm(EMPTY), CONTENT_RULES);
  assert.deepEqual(wrongKeys(state), ["name", "category", "owner", "start", "end", "scope"]);
  assert.equal(state.errors.name, "请填写名称");
  assert.equal(state.summary, true);
});

test("空着的必填项，动过再离开才说", () => {
  const before = startForm(EMPTY);
  assert.deepEqual(leaveField(before, CONTENT_RULES, "name").errors, {});
  const typed = changeForm(before, CONTENT_RULES, { name: "季" });
  const erased = changeForm(typed, CONTENT_RULES, { name: "" });
  assert.deepEqual(erased.errors, {}, "还在写的时候不说");
  assert.deepEqual(leaveField(erased, CONTENT_RULES, "name").errors, { name: "请填写名称" });
});

test("离开一项只检查这一项", () => {
  const state = leaveField(start({ name: "名".repeat(41), end: null }), CONTENT_RULES, "name");
  assert.deepEqual(state.errors, { name: "名称最多 40 个字" });
});

test("改对了立刻消失，几处跟着减，全部改对就不再写", () => {
  const wrong = checkForm(start({ name: "", end: "2026-12-20" }), CONTENT_RULES);
  assert.deepEqual(wrongKeys(wrong), ["name", "end"]);
  const once = changeForm(wrong, CONTENT_RULES, { name: "报" });
  assert.deepEqual(wrongKeys(once), ["end"]);
  assert.equal(once.summary, true);
  const twice = changeForm(once, CONTENT_RULES, { end: "2026-12-25" });
  assert.deepEqual(twice.errors, {});
  assert.equal(twice.summary, false);
});

test("还是错的，换成现在的原因", () => {
  const wrong = checkForm(start({ name: "" }), CONTENT_RULES);
  const longer = changeForm(wrong, CONTENT_RULES, { name: "名".repeat(41) });
  assert.equal(longer.errors.name, "名称最多 40 个字");
});

test("截止日期要晚于开始日期，同一天也不行，两边改哪个都重新检查", () => {
  const message = "截止日期要晚于开始日期";
  const same = leaveField(start({ end: "2026-12-24" }), CONTENT_RULES, "end");
  assert.equal(same.errors.end, message);
  const moved = changeForm(start(), CONTENT_RULES, { start: "2027-04-01" });
  assert.deepEqual(moved.errors, { end: message }, "改开始日期，说的是截止日期");
  assert.deepEqual(changeForm(moved, CONTENT_RULES, { start: "2026-12-30" }).errors, {});
  const noEnd = changeForm(start({ end: null }), CONTENT_RULES, { start: "2027-04-01" });
  assert.deepEqual(noEnd.errors, {}, "截止日期还没填，不急着说");
});

test("认不出来的日期说怎么写，改成能认的再按规则检查", () => {
  const message = "请写成 2026-12-26 这样的日期";
  const typed = changeForm(start(), CONTENT_RULES, { end: null });
  const wrong = markUnreadable(typed, CONTENT_RULES, "end", message);
  assert.equal(wrong.errors.end, message);
  assert.equal(checkForm(wrong, CONTENT_RULES).errors.end, message);
  const fixed = markUnreadable(
    changeForm(wrong, CONTENT_RULES, { end: "2027-01-01" }),
    CONTENT_RULES,
    "end",
    null,
  );
  assert.deepEqual(fixed.errors, {});
  const cleared = markUnreadable(wrong, CONTENT_RULES, "end", null);
  assert.equal(cleared.errors.end, "请选择截止日期");
});

test("指定成员时才要选成员", () => {
  assert.deepEqual(wrongKeys(checkForm(start({ scope: "members" }), CONTENT_RULES)), ["members"]);
  const switched = changeForm(start(), CONTENT_RULES, { scope: "members" });
  assert.deepEqual(switched.errors, {}, "刚选上，还没来得及选人");
});

test("分步只检查这一步的几项", () => {
  const state = checkForm(startForm(EMPTY), CONTENT_RULES, ["name", "owner"]);
  assert.deepEqual(wrongKeys(state), ["name", "owner"]);
});

test("表情算一个字，只有空格等于没填", () => {
  assert.deepEqual(checkForm(start({ name: "😀".repeat(40) }), CONTENT_RULES).errors, {});
  assert.ok(checkForm(start({ name: "😀".repeat(41) }), CONTENT_RULES).errors.name);
  assert.equal(checkForm(start({ name: "   " }), CONTENT_RULES).errors.name, "请填写名称");
});

const DETAIL: ContentDetail = {
  ...FILLED,
  price: 128,
  cost: null,
  minOrder: 12,
  currency: "人民币",
  alert: true,
  minStock: 100,
  warehouse: "一号仓库",
  tags: [],
  order: null,
  exportable: true,
};

test("关掉提醒，库存下限就不检查", () => {
  const wrong = checkForm(startForm({ ...DETAIL, minStock: null }), DETAIL_RULES);
  assert.deepEqual(wrong.errors, { minStock: "请填写库存下限" });
  assert.deepEqual(changeForm(wrong, DETAIL_RULES, { alert: false }).errors, {});
});

test("金额可以是 0，单价不可以", () => {
  const brief: ContentBrief = { ...FILLED, amount: 0 };
  assert.deepEqual(checkForm(startForm(brief), BRIEF_RULES).errors, {});
  const blank = startForm<ContentBrief>({ ...brief, amount: null });
  assert.deepEqual(checkForm(blank, BRIEF_RULES).errors, { amount: "请填写金额" });
  assert.deepEqual(checkForm(startForm({ ...DETAIL, price: 0 }), DETAIL_RULES).errors, {
    price: "单价要大于 0",
  });
});
