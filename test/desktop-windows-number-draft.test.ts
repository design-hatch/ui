import assert from "node:assert/strict";
import { test } from "node:test";
import { createNumberDraft, tidyNumber } from "../packages/desktop/src/parts/number-draft.ts";

/** 记下每个对象收到了什么 */
function setup() {
  const log: string[] = [];
  const target = (name: string, range: { min?: number; max?: number } = {}) => ({
    change: (value: number | null) => log.push(`改 ${name} ${value}`),
    commit: (value: number | null) => log.push(`存 ${name} ${value}`),
    decimals: 0,
    ...range,
  });
  return { log, target, draft: createNumberDraft() };
}

test("收到范围里，多出来的小数四舍五入，空着的不动", () => {
  assert.equal(tidyNumber(240, { min: 1, max: 200, decimals: 0 }), 200);
  assert.equal(tidyNumber(-3, { min: 1, decimals: 0 }), 1);
  assert.equal(tidyNumber(1.256, { decimals: 2 }), 1.26);
  assert.equal(tidyNumber(null, { min: 1, decimals: 0 }), null);
});

test("写完了只交一次，没改过的不交", () => {
  const { log, target, draft } = setup();
  draft.commit(10);
  draft.settle();
  assert.deepEqual(log, []);
  draft.change(55, target("甲"));
  assert.equal(draft.replaced(55, target("甲")), false);
  draft.commit(55);
  draft.settle();
  assert.deepEqual(log, ["改 甲 55", "存 甲 55"]);
});

test("写了一半换成另一个对象：替原来的收尾，新的什么也收不到", () => {
  const { log, target, draft } = setup();
  draft.change(240, target("甲", { max: 200 }));
  assert.equal(draft.replaced(240, target("甲", { max: 200 })), false);
  assert.equal(draft.replaced(7, target("乙")), true);
  draft.settle();
  assert.deepEqual(log, ["改 甲 240", "改 甲 200", "存 甲 200"]);
  assert.equal(draft.replaced(7, target("乙")), false);
});

test("两个对象的值刚好一样，看不出换了，离开时也存到原来的", () => {
  const { log, target, draft } = setup();
  draft.change(55, target("甲"));
  draft.replaced(55, target("甲"));
  assert.equal(draft.replaced(55, target("乙")), false);
  draft.change(50, target("乙"), true);
  draft.commit(50);
  assert.deepEqual(log, ["改 甲 55", "改 甲 50", "存 甲 50"]);
});

test("外面把空着的存成 0 不算换了，接着又变才算", () => {
  const { target, draft } = setup();
  draft.change(null, target("甲"));
  assert.equal(draft.replaced(0, target("甲")), false);
  assert.equal(draft.replaced(0, target("甲")), false);
  assert.equal(draft.replaced(99, target("甲")), true);
});

test("收尾用看得到新值的那个回调，不用打字那一刻的", () => {
  const { log, target, draft } = setup();
  draft.change(55, target("旧的"));
  draft.replaced(55, target("新的"));
  draft.settle();
  assert.deepEqual(log, ["改 旧的 55", "存 新的 55"]);
});

test("收尾时回调里又引起更新，不会再交一次", () => {
  const draft = createNumberDraft();
  let times = 0;
  const commit = () => {
    times += 1;
    draft.settle();
  };
  draft.change(5, { commit, decimals: 0 });
  draft.settle();
  assert.equal(times, 1);
});
