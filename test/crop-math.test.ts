import assert from "node:assert/strict";
import { test } from "node:test";
import { loadBase } from "./base-native-source.ts";

const { cropAreaOf, cropReach, settleCrop } = await loadBase("crop-math");

const wide = { width: 4000, height: 3000 };

test("没放大时框住最大的一块，居中", () => {
  assert.deepEqual(cropAreaOf(wide, 1, { zoom: 1, x: 2000, y: 1500 }), {
    x: 500,
    y: 0,
    width: 3000,
    height: 3000,
  });
  assert.deepEqual(cropAreaOf(wide, 2, { zoom: 1, x: 2000, y: 1500 }), {
    x: 0,
    y: 500,
    width: 4000,
    height: 2000,
  });
});

test("框的中心离图片的边至少半个框", () => {
  assert.deepEqual(cropReach(wide, 1, 2), { left: 750, right: 3250, top: 750, bottom: 2250 });
});

test("松手后回到最近的、图片铺满框的地方", () => {
  assert.deepEqual(settleCrop(wide, 1, 5, { zoom: 0.5, x: 0, y: 0 }), {
    zoom: 1,
    x: 1500,
    y: 1500,
  });
  assert.deepEqual(settleCrop(wide, 1, 5, { zoom: 9, x: 4000, y: 1500 }), {
    zoom: 5,
    x: 3700,
    y: 1500,
  });
});

test("交出的范围是整数，不超出原图", () => {
  const image = { width: 1001, height: 777 };
  for (const zoom of [1, 1.3, 2.7, 5])
    for (const aspect of [1, 4 / 3, 0.7])
      for (const corner of [0, 9999]) {
        const at = settleCrop(image, aspect, 5, { zoom, x: corner, y: corner });
        const area = cropAreaOf(image, aspect, at);
        assert.ok(Object.values(area).every(Number.isInteger));
        assert.ok(area.x >= 0 && area.x + area.width <= image.width);
        assert.ok(area.y >= 0 && area.y + area.height <= image.height);
      }
});
