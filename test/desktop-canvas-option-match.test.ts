import assert from "node:assert/strict";
import { test } from "node:test";
import {
  exactOption,
  matchesOption,
  mergeChosen,
} from "../packages/desktop/src/parts/option-match.ts";

const cities = [
  { label: "上海", keywords: "shanghai sh" },
  { label: "杭州", keywords: "hangzhou hz" },
  { label: "惠州", keywords: "huizhou hz" },
  { label: "New York" },
  { label: "拉萨", keywords: "lasa ls", disabled: true },
];
const found = (text: string) =>
  cities.filter((city) => matchesOption(city, text)).map(({ label }) => label);

test("按文字和拼音找，不计较大小写、空格和全角", () => {
  assert.deepEqual(found("海"), ["上海"]);
  assert.deepEqual(found("H"), ["杭州", "惠州"]);
  assert.deepEqual(found("shang hai"), ["上海"]);
  assert.deepEqual(found("ＳＨ"), ["上海"]);
  assert.deepEqual(found("york"), ["New York"]);
  assert.deepEqual(found("上京"), []);
  assert.equal(found("").length, cities.length);
});

test("正好写对一项才算选中", () => {
  assert.equal(exactOption(cities, " 上海 ")?.label, "上海");
  assert.equal(exactOption(cities, "Shanghai")?.label, "上海");
  assert.equal(exactOption(cities, "newyork")?.label, "New York");
  assert.equal(exactOption(cities, "hz"), undefined);
  assert.equal(exactOption(cities, "上"), undefined);
  assert.equal(exactOption(cities, ""), undefined);
  assert.equal(exactOption(cities, "拉萨"), undefined);
});

test("同名的有几个时不替人选，原来选的就是这个名字时不变", () => {
  const people = [
    { value: "design", label: "张伟" },
    { value: "sales", label: "张伟" },
    { value: "ln", label: "李娜" },
  ];
  assert.equal(exactOption(people, "张伟"), undefined);
  assert.equal(exactOption(people, "张伟", people[2]), undefined);
  assert.equal(exactOption(people, " 张伟", people[1])?.value, "sales");
  assert.equal(exactOption(people, "李娜", people[1])?.value, "ln");
  // 选中的已经不在选项里，写的还是它的名称
  const gone = { value: "gone", label: "已离职" };
  assert.equal(exactOption(people, "已离职", gone), gone);
});

test("多选里没显示的留在原来的位置", () => {
  const before = ["work", "archived", "home"];
  const shown = ["work", "home"];
  assert.deepEqual(mergeChosen(before, shown, ["home"]), ["archived", "home"]);
  assert.deepEqual(mergeChosen(before, shown, ["work"]), ["work", "archived"]);
  assert.deepEqual(mergeChosen(before, shown, ["work", "home", "new"]), [...before, "new"]);
  assert.deepEqual(mergeChosen(before, shown, []), ["archived"]);
  assert.deepEqual(mergeChosen(["a", "a"], ["a"], ["a", "b"]), ["a", "b"]);
});
