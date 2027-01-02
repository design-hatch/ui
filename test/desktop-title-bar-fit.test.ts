import assert from "node:assert/strict";
import { test } from "node:test";
import {
  fitTitleBar,
  type TitleBarFit,
  type TitleBarParts,
} from "../packages/desktop/src/parts/title-bar-fit.ts";

/** 应用图标、四个菜单、标题、搜索框、两个按钮，宽度和界面上量到的差不多 */
const BAR: TitleBarParts = {
  width: 1000,
  gap: 16,
  button: 32,
  leading: 24,
  menu: 200,
  title: true,
  search: { beside: 0, busy: false },
  trailing: 72,
  controls: 138,
};
/** 收了哪些，按先后写出来 */
const names = (fit: TitleBarFit) =>
  (["search", "menu", "untitled", "bare", "cut"] as const).filter((key) => fit[key]).join(" ");
const fit = (width: number, more: Partial<TitleBarParts> = {}) =>
  names(fitTitleBar({ ...BAR, width, ...more }));
/** 一样东西一直收着，最宽到多少 */
const widest = (key: keyof TitleBarFit, more: Partial<TitleBarParts> = {}) => {
  let found = 0;
  for (let width = 0; width <= 1200; width++)
    if (fitTitleBar({ ...BAR, width, ...more })[key]) found = width;
  return found;
};

test("标题 36、搜索框 120 都放得下时什么都不收", () => {
  // 左 24 + 200 + 8 + 36，中 120，右 72 + 8 + 138，两个间隔 32
  assert.equal(fit(638), "");
  assert.equal(fit(637), "search");
});

test("搜索框收成图标还不够，再把菜单收成一个按钮", () => {
  // 图标 32，和右边隔 8
  assert.equal(fit(542), "search");
  assert.equal(fit(541), "search menu");
});

test("都收了以后先不写标题，再从左边裁", () => {
  assert.equal(fit(374), "search menu");
  assert.equal(fit(373), "search menu untitled");
  assert.equal(fit(330), "search menu untitled");
  assert.equal(fit(329), "search menu untitled cut");
});

test("越窄收得越多，不会跳回去", () => {
  const order = ["search", "menu", "untitled", "cut"] as const;
  const edges = order.map((key) => widest(key));
  assert.deepEqual(
    edges,
    edges.toSorted((a, b) => b - a),
  );
  for (const key of order)
    for (let width = 0; width <= widest(key); width++)
      assert.ok(fitTitleBar({ ...BAR, width })[key], `${key} ${width}`);
});

test("搜索框展开时标题让出位置，先收菜单，再藏右边的按钮", () => {
  const search = { beside: 0, busy: true };
  // 放得下时用不着展开，标题照样在
  assert.equal(fit(638, { search }), "");
  assert.equal(fit(594, { search }), "search untitled");
  assert.equal(fit(593, { search }), "search menu untitled");
  assert.equal(fit(426, { search }), "search menu untitled");
  assert.equal(fit(425, { search }), "search menu untitled bare");
  assert.equal(fit(346, { search }), "search menu untitled bare");
  assert.equal(fit(345, { search }), "search menu untitled bare cut");
});

test("没有菜单时只收搜索框，没有搜索框时只收菜单", () => {
  assert.equal(fit(437, { menu: undefined }), "search");
  assert.equal(fit(300, { menu: undefined }), "search untitled");
  assert.equal(fit(502, { search: undefined }), "");
  assert.equal(fit(501, { search: undefined }), "menu");
});

test("中间放的不是搜索框：先收菜单，它再收窄到没有", () => {
  const more = { search: undefined, center: 160 };
  assert.equal(fit(678, more), "");
  assert.equal(fit(677, more), "menu");
  assert.equal(fit(509, more), "menu untitled");
  assert.equal(fit(306, more), "menu untitled");
  assert.equal(fit(305, more), "menu untitled cut");
});

test("没有能收的东西时只在放不下那一刻裁", () => {
  const more = { search: undefined, menu: undefined, leading: 96 };
  // 标题截到没有了，它前面的 8 还在
  assert.equal(fit(338, more), "");
  assert.equal(fit(337, more), "cut");
  assert.equal(fit(330, { ...more, title: false }), "");
  // 中间的自己会收窄，只多算一个间隔
  assert.equal(fit(354, { ...more, center: 160 }), "");
  assert.equal(fit(353, { ...more, center: 160 }), "cut");
});

test("搜索框旁边还有东西时一起算", () => {
  assert.equal(fit(678, { search: { beside: 40, busy: false } }), "");
  assert.equal(fit(677, { search: { beside: 40, busy: false } }), "search");
});
