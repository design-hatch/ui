import assert from "node:assert/strict";
import { test } from "node:test";
import { menuPosition } from "../packages/mobile/src/parts/menu-position.ts";

const screen = { width: 390, height: 844, top: 62, bottom: 34 };
const size = { width: 240, height: 200, gap: 8, margin: 16 };
const row = { x: 16, y: 100, width: 358, height: 56 };

test("优先放在条目下方，放不下改到上方", () => {
  assert.equal(menuPosition(row, size, screen).top, 164);
  assert.equal(menuPosition({ ...row, y: 600 }, size, screen).top, 392);
});

test("上下都放不下时贴着安全区的底边，再高就从顶部安全区开始", () => {
  const tall = { ...row, height: 600 };
  assert.equal(menuPosition(tall, size, screen).top, 610);
  assert.equal(menuPosition(tall, { ...size, height: 800 }, screen).top, 62);
});

test("看条目的中间在屏幕哪一半，和那一边对齐；指定了就按指定的", () => {
  assert.equal(menuPosition(row, size, screen).left, 16);
  const right = { x: 200, y: 100, width: 174, height: 40 };
  assert.equal(menuPosition(right, size, screen).left, 134);
  assert.equal(menuPosition({ ...right, x: 60, width: 314 }, size, screen, "left").left, 60);
});

test("离屏幕左右至少 16", () => {
  const all = { x: 0, y: 100, width: 390, height: 56 };
  assert.equal(menuPosition(all, size, screen, "left").left, 16);
  assert.equal(menuPosition(all, size, screen, "right").left, 134);
});
