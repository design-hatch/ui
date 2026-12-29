import assert from "node:assert/strict";
import { test } from "node:test";
import { keepIn, snap } from "../apps/showcase-desktop/src/layouts/screens/snap.ts";

const area = { left: 0, top: 33, right: 816, bottom: 520 };
const box = { width: 240, height: 132 };

test("拖到外面时留在屏幕里", () => {
  assert.deepEqual(keepIn({ x: -50, y: 0 }, box, area), { x: 0, y: 33 });
  assert.deepEqual(keepIn({ x: 900, y: 900 }, box, area), { x: 576, y: 388 });
});

test("离边近才吸过去，隔 8", () => {
  assert.deepEqual(snap({ x: 10, y: 200 }, box, area), { x: 8, y: 200 });
  assert.deepEqual(snap({ x: 560, y: 380 }, box, area), { x: 568, y: 380 });
  assert.deepEqual(snap({ x: 100, y: 100 }, box, area), { x: 100, y: 100 });
});

test("比屏幕还大时靠左上角", () => {
  assert.deepEqual(keepIn({ x: 50, y: 50 }, { width: 2000, height: 2000 }, area), { x: 0, y: 33 });
});
