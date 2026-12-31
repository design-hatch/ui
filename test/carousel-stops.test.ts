import assert from "node:assert/strict";
import { test } from "node:test";
import {
  carouselStops,
  clampPage,
} from "../packages/base-native/src/page/internal/carousel-stops.ts";

test("一次一张：每张停在边距后面，左右正好露不出别的", () => {
  assert.deepEqual(
    carouselStops({ count: 3, width: 400, slide: 368, gap: 16, margin: 16 }),
    [0, 384, 768],
  );
});

test("露出下一张：最后一张靠右停，右边不留一块空", () => {
  // 内容一共宽 16 + 320×3 + 12×2 + 16 = 1016
  assert.deepEqual(
    carouselStops({ count: 3, width: 400, slide: 320, gap: 12, margin: 16 }),
    [0, 332, 616],
  );
});

test("只有一张、一张都没有", () => {
  assert.deepEqual(carouselStops({ count: 1, width: 400, slide: 320, gap: 12, margin: 16 }), [0]);
  assert.deepEqual(carouselStops({ count: 0, width: 400, slide: 320, gap: 12, margin: 16 }), []);
});

test("滑过了头、图变少以后，还算在有的那几张里", () => {
  assert.equal(clampPage(-1, 3), 0);
  assert.equal(clampPage(5, 3), 2);
  assert.equal(clampPage(1, 3), 1);
  assert.equal(clampPage(2, 0), 0);
});
