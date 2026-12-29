import assert from "node:assert/strict";
import { test } from "node:test";
import {
  fitView,
  isOutside,
  nextZoom,
  toCanvas,
  toScreen,
  zoomAt,
} from "../apps/showcase-desktop/src/layouts/canvas-zoom.ts";

const poster = { x: 0, y: 0, width: 300, height: 440 };

test("打开时放在设计稿画的位置", () => {
  assert.deepEqual(fitView(poster, { width: 560, height: 612 }), { x: 130, y: 64, zoom: 1 });
});

test("放不下时缩小，不放大", () => {
  const { zoom } = fitView(poster, { width: 612, height: 404 });
  assert.ok(zoom > 0.6 && zoom < 0.7);
  assert.equal(fitView(poster, { width: 2000, height: 2000 }).zoom, 1);
});

test("光标底下的那一点不动", () => {
  const view = { x: 130, y: 64, zoom: 1 };
  const at = { x: 200, y: 300 };
  const before = toCanvas(at, view);
  const after = toCanvas(at, zoomAt(view, at, 2));
  assert.ok(Math.abs(before.x - after.x) < 1 && Math.abs(before.y - after.y) < 1);
  assert.equal(zoomAt(view, at, 100).zoom, 4);
  assert.equal(zoomAt(view, at, 0).zoom, 0.1);
});

test("一档一档放大缩小，停在两头", () => {
  assert.equal(nextZoom(1, "in"), 1.25);
  assert.equal(nextZoom(0.66, "out"), 0.5);
  assert.equal(nextZoom(4, "in"), 4);
  assert.equal(nextZoom(0.1, "out"), 0.1);
});

test("看不看得到", () => {
  const view = { x: 130, y: 64, zoom: 1 };
  assert.deepEqual(toScreen({ x: 24, y: 36, width: 120, height: 36 }, view), {
    x: 154,
    y: 100,
    width: 120,
    height: 36,
  });
  const size = { width: 560, height: 612 };
  assert.equal(isOutside({ x: 480, y: 0, width: 10, height: 10 }, view, size), true);
  assert.equal(isOutside(poster, view, size), false);
});
