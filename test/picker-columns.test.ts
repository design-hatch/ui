import assert from "node:assert/strict";
import { test } from "node:test";
import { loadBase } from "./base-native-source.ts";

const { pickerMachine } = await loadBase("picker-columns");

type Column = { id: string; items: string[]; index: number; pick: (index: number) => unknown };
/** 写法同基础库的 PickerSource，这里不核对类型 */
type Source = Record<string, unknown> & { type: string };

/** 打开选择器，依次滚到 [第几列, 第几项]，返回每一列停在哪、点确定交出什么 */
function run(source: Source, ...picks: [number, number][]) {
  let confirmed: unknown;
  const machine = pickerMachine(
    { ...source, onConfirm: (value: unknown) => (confirmed = value) },
    "今天",
  );
  let draft = machine.start();
  for (const [column, index] of picks) draft = machine.columns(draft)[column]?.pick(index) ?? draft;
  const columns: Column[] = machine.columns(draft);
  machine.confirm(draft);
  return { columns, confirmed, at: columns.map(({ index, items }) => items[index]) };
}

const onConfirm = () => {};
const now = new Date(2026, 11, 23, 14, 32);

test("单列：没选过停在第一项，选过停在那一项", () => {
  const options = ["a", "b", "c"].map((value) => ({ value, label: value.toUpperCase() }));
  assert.equal(run({ type: "list", options, onConfirm }).confirmed, "a");
  assert.equal(run({ type: "list", options, value: "c", onConfirm }).confirmed, "c");
  assert.equal(run({ type: "list", options, value: "没有的", onConfirm }).confirmed, "a");
  assert.equal(run({ type: "list", options: [], onConfirm }).confirmed, undefined);
});

test("时间：默认停在现在，往后靠到整格；原来的值往前靠", () => {
  assert.deepEqual(run({ type: "time", now, onConfirm }).confirmed, { hour: 14, minute: 35 });
  const value = { hour: 9, minute: 58 };
  assert.deepEqual(run({ type: "time", value, onConfirm }).confirmed, { hour: 9, minute: 55 });
  const exact = run({ type: "time", value, minuteStep: 1, onConfirm }, [0, 0]);
  assert.deepEqual(exact.confirmed, { hour: 0, minute: 58 });
  assert.deepEqual(exact.at, ["00", "58"]);
});

test("日期和时间：今天写成文字，默认能选到一年以后的前一天", () => {
  const { columns, at } = run({ type: "datetime", now, onConfirm });
  assert.deepEqual(at, ["今天", "14", "35"]);
  assert.equal(columns[0]?.items[1], "12月24日 周四");
  assert.equal(columns[0]?.items.length, 365);
});

test("日期和时间：滚到范围外面退回来", () => {
  const source = { type: "datetime", now, min: now, onConfirm } as const;
  assert.deepEqual(run(source, [1, 8]).at, ["今天", "14", "35"]);
  assert.deepEqual(run(source, [0, 1], [1, 8]).at, ["12月24日 周四", "08", "35"]);
  const max = new Date(2026, 11, 24, 10, 2);
  assert.deepEqual(run({ ...source, max }, [0, 1]).at, ["12月24日 周四", "10", "00"]);
});

test("联动：换了上一级，下面几级从第一项开始，整列重来", () => {
  const leaf = (value: string) => ({ value, label: value });
  const options = [
    { ...leaf("浙江"), children: [leaf("杭州"), leaf("宁波")] },
    { ...leaf("江苏"), children: [leaf("南京"), leaf("苏州")] },
  ];
  const source: Source = { type: "cascade", options, value: ["浙江", "宁波"], onConfirm };
  const before = run(source);
  assert.deepEqual(before.confirmed, ["浙江", "宁波"]);
  const after = run(source, [0, 1]);
  assert.deepEqual(after.confirmed, ["江苏", "南京"]);
  assert.equal(before.columns[0]?.id, after.columns[0]?.id);
  assert.notEqual(before.columns[1]?.id, after.columns[1]?.id);
  assert.deepEqual(run({ ...source, value: undefined }).confirmed, ["浙江", "杭州"]);
});
