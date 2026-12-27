import assert from "node:assert/strict";
import { test } from "node:test";
import { exactOption, matchesOption } from "../registry/desktop/ui/parts/option-match.ts";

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
