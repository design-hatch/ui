import assert from "node:assert/strict";
import { test } from "node:test";
import {
  foldSlices,
  formatCompact,
  formatNumber,
  formatPercent,
  levelOf,
  niceTicks,
  numberOf,
  sliceValue,
  spreadLabels,
  tidy,
  visibleTicks,
} from "../packages/admin/src/parts/chart-scale.ts";

test("设计稿里的几种纵轴都算得出来", () => {
  assert.deepEqual(niceTicks([4200, 9860], 0.08), [0, 3000, 6000, 9000, 12000]);
  assert.deepEqual(niceTicks([120, 560]), [0, 200, 400, 600]);
  assert.deepEqual(niceTicks([18000]), [0, 6000, 12000, 18000]);
});

test("刻度总是包含 0，盖住所有的数，分 3 到 4 格", () => {
  const cases = [
    [1.2, 0.4],
    [0.0031, 0.0007],
    [-1500, 1900],
    [-8, -3],
    [987_654_321_000, 1_260_000_000_000],
    [99.9, 13.7],
    [7, 3],
  ];
  for (const values of cases) {
    const ticks = niceTicks(values);
    assert.ok(ticks.includes(0), `${values} 没有 0：${ticks}`);
    assert.ok(ticks[0]! <= Math.min(...values) || ticks[0] === 0);
    assert.ok(ticks.at(-1)! >= Math.max(0, ...values), `${values} 没盖住：${ticks}`);
    assert.ok(ticks.length >= 4 && ticks.length <= 5, `${values} 格数不对：${ticks}`);
  }
});

test("没有数、全是 0、都很小时也有刻度，整数的不出小数", () => {
  assert.deepEqual(niceTicks([]), [0, 1]);
  assert.deepEqual(niceTicks([0, 0, 0]), [0, 1]);
  for (const max of [1, 2, 3, 4, 5]) {
    const ticks = niceTicks([0, max]);
    assert.ok(ticks.every(Number.isInteger), `${max}：${ticks}`);
    assert.ok(ticks.at(-1)! >= max);
  }
});

test("上面要写数值时，最大的数不顶到头", () => {
  const ticks = niceTicks([12000], 0.08);
  assert.ok(ticks.at(-1)! >= 12000 * 1.08);
});

test("不到 1 的数不会写成 0，刻度也不会写重", () => {
  assert.equal(formatNumber(9860.456), "9,860.46");
  assert.equal(formatNumber(0.0031), "0.0031");
  assert.equal(formatNumber(0), "0");
  assert.equal(formatNumber(tidy(0.1 + 0.2)), "0.3");
  for (const max of [0.1, 0.02, 0.0031, -0.5]) {
    const texts = niceTicks([max]).map(formatCompact);
    assert.equal(new Set(texts).size, texts.length, `${max}：${texts}`);
  }
  assert.deepEqual(niceTicks([0.1]).map(formatCompact), ["0", "0.025", "0.05", "0.075", "0.1"]);
});

test("占比不出 NaN，很小的不写成 0%，差一点的不写成 100%", () => {
  assert.equal(formatPercent(1, 0), null);
  assert.equal(formatPercent(0, 0), null);
  assert.equal(formatPercent(0, 8), "0%");
  assert.equal(formatPercent(8, 8), "100%");
  assert.equal(formatPercent(3740, 9860), "38%");
  assert.equal(formatPercent(1, 400), "0.2%");
  assert.equal(formatPercent(1, 100_000), "<0.1%");
  assert.equal(formatPercent(9999, 10_000), "99.9%");
  assert.equal(formatPercent(440, 428), "103%");
});

test("只认真的数", () => {
  const row = { a: 0, b: null, c: Number.NaN, d: "12", "e.f": 3 };
  assert.deepEqual(
    ["a", "b", "c", "d", "e.f", "g"].map((key) => numberOf(row, key)),
    [0, null, null, null, 3, null],
  );
  assert.equal(formatCompact(9000), "9K");
});

test("横轴写不下时隔几个写一个，最后一个一定写", () => {
  const months = Array.from({ length: 12 }, (_, index) => `${index + 1} 月`);
  assert.equal(visibleTicks(months, 60).length, 12);
  const some = visibleTicks(months, 20);
  assert.ok(some.length < 12);
  assert.ok(some.includes(11));
  assert.deepEqual(visibleTicks([], 0), []);
  assert.deepEqual(visibleTicks(["12 月"], 0), [0]);
});

test("线尾的数值不叠在一起，也不出上下边", () => {
  const near = spreadLabels([100, 102, 104, 106], { top: 8, bottom: 220 });
  const sorted = [...near].sort((a, b) => a - b);
  for (let index = 1; index < sorted.length; index += 1)
    assert.ok(sorted[index]! - sorted[index - 1]! >= 16);
  for (const points of [
    [0, 1, 2, 3],
    [219, 220, 220, 220],
  ]) {
    const labels = spreadLabels(points, { top: 8, bottom: 220 });
    assert.ok(Math.max(...labels) <= 220);
    assert.ok(Math.min(...labels) >= 8);
  }
});

test("环形图超过 5 块时，最大的 4 块按原来的先后，其余并进其他", () => {
  const items = [42, 6, 35, 28, 3, 61, 9].map((value) => ({ value }));
  const { shown, rest } = foldSlices(items);
  assert.deepEqual(
    shown.map(({ value }) => value),
    [42, 35, 28, 61],
  );
  assert.equal(rest, 18);
  assert.equal(foldSlices(items.slice(0, 5)).rest, null);
  assert.equal(foldSlices(items.slice(0, 5)).shown.length, 5);
});

test("标了“其他”的一直算在其他里，再大也不单独占一块", () => {
  const { shown, rest } = foldSlices([{ value: 5 }, { value: 100, other: true }, { value: 3 }]);
  assert.deepEqual(
    shown.map(({ value }) => value),
    [5, 3],
  );
  assert.equal(rest, 100);
  assert.equal(sliceValue({ value: -4 }), 0);
  assert.equal(sliceValue({ value: Number.NaN }), 0);
});

test("热力图的级别从 0 到 4，全是 0 时都是最浅的", () => {
  assert.equal(levelOf(0, 0, 0), 0);
  assert.equal(levelOf(0, 0, 100), 0);
  assert.equal(levelOf(1, 1, 100), 0);
  assert.equal(levelOf(50, 0, 100), 2);
  assert.equal(levelOf(100, 0, 100), 4);
  assert.equal(levelOf(-10, -10, 10), 0);
  assert.equal(levelOf(10, -10, 10), 4);
});
