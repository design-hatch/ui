import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addLayers,
  arrange,
  boxBetween,
  changeLayers,
  copyLayer,
  createLayer,
  findLayer,
  frameAt,
  type FrameLayer,
  freeName,
  type Layer,
  layersIn,
  outermost,
  removeLayers,
  resizeBox,
  shared,
} from "../apps/showcase-desktop/src/layouts/canvas-model.ts";

const rect = (id: string, x: number, y: number, more: Partial<Layer> = {}): Layer =>
  ({ ...createLayer("rect", id, { x, y, width: 10, height: 10 }), id, ...more }) as Layer;
const frame = (id: string, x: number, children: Layer[]): FrameLayer =>
  ({
    ...createLayer("frame", id, { x, y: 0, width: 100, height: 100 }),
    id,
    children,
  }) as FrameLayer;
const layers = [frame("one", 50, [rect("a", 10, 10), rect("b", 40, 40)]), frame("two", 300, [])];
const ids = (list: readonly { id: string }[]) => list.map(({ id }) => id);

test("画框里的位置加上画框的，才是画布上的", () => {
  assert.deepEqual(findLayer(layers, "a")?.box, { x: 60, y: 10, width: 10, height: 10 });
  assert.equal(findLayer(layers, "a")?.parent?.id, "one");
});

test("画框和里面的都选中，只算画框", () => {
  assert.deepEqual(ids(outermost(layers, new Set(["a", "one"]))), ["one"]);
  assert.deepEqual(ids(outermost(layers, new Set(["a", "two"]))), ["a", "two"]);
});

test("只换改过的，别的还是原来的对象", () => {
  const next = changeLayers(layers, new Set(["a"]), (layer) => ({ ...layer, x: 1 }));
  assert.equal(findLayer(next, "a")?.layer.x, 1);
  assert.equal(next[1], layers[1]);
  assert.equal(findLayer(next, "b")?.layer, findLayer(layers, "b")?.layer);
  assert.equal(
    changeLayers(layers, new Set(["a"]), (layer) => layer),
    layers,
  );
});

test("删掉、放到最上面、换前后", () => {
  assert.equal(findLayer(removeLayers(layers, new Set(["b"])), "b"), undefined);
  const added = addLayers(layers, [rect("c", 0, 0)], "one");
  assert.deepEqual(ids((added[0] as FrameLayer).children), ["c", "a", "b"]);
  assert.deepEqual(ids(addLayers(layers, [rect("c", 0, 0)], "没有")), ["c", "one", "two"]);
  const back = arrange(layers, new Set(["a"]), "back");
  assert.deepEqual(ids((back[0] as FrameLayer).children), ["b", "a"]);
});

test("复制的一份 id 都是新的", () => {
  const copy = copyLayer(layers[0] as Layer, 10) as FrameLayer;
  assert.equal(copy.x, 60);
  assert.notEqual(copy.id, "one");
  assert.ok(!ids(copy.children).includes("a"));
  assert.equal(copy.children[0]?.x, 10);
});

test("名称不重复", () => {
  assert.equal(freeName(layers, "矩形"), "矩形");
  assert.equal(freeName([rect("x", 0, 0, { name: "矩形" })], "矩形"), "矩形 2");
});

test("往哪边拖都能画，按着 Shift 是正方形", () => {
  assert.deepEqual(boxBetween({ x: 50, y: 50 }, { x: 20, y: 90 }), {
    x: 20,
    y: 50,
    width: 30,
    height: 40,
  });
  assert.deepEqual(boxBetween({ x: 50, y: 50 }, { x: 20, y: 90 }, true), {
    x: 10,
    y: 50,
    width: 40,
    height: 40,
  });
});

test("拖一个角，对面的角不动，拖过头停在 1", () => {
  const box = { x: 100, y: 100, width: 50, height: 20 };
  assert.deepEqual(resizeBox(box, { left: true, top: true }, { x: 10, y: -5 }), {
    x: 110,
    y: 95,
    width: 40,
    height: 25,
  });
  assert.deepEqual(resizeBox(box, { left: true, top: false }, { x: 500, y: 0 }), {
    x: 149,
    y: 100,
    width: 1,
    height: 20,
  });
  assert.deepEqual(resizeBox(box, { left: false, top: false }, { x: 50, y: 0 }, true), {
    x: 100,
    y: 100,
    width: 100,
    height: 40,
  });
});

test("框选：画框要整个框住，锁住和藏起来的不算", () => {
  assert.deepEqual(layersIn(layers, { x: 55, y: 5, width: 20, height: 20 }), ["a"]);
  assert.deepEqual(layersIn(layers, { x: 0, y: 0, width: 200, height: 200 }), ["one"]);
  const some = [rect("x", 0, 0, { locked: true }), rect("y", 0, 0, { hidden: true })];
  assert.deepEqual(layersIn(some, { x: 0, y: 0, width: 20, height: 20 }), []);
  assert.equal(frameAt(layers, { x: 310, y: 5 })?.layer.id, "two");
  assert.equal(frameAt(layers, { x: 5, y: 5 }), undefined);
});

test("几个不一样时是 null", () => {
  assert.equal(
    shared([1, 1], (value) => value),
    1,
  );
  assert.equal(
    shared([1, 2], (value) => value),
    null,
  );
  assert.equal(
    shared([], (value) => value),
    null,
  );
});

test("框选：画框锁住了，里面的也不算", () => {
  const some = layers.map((layer) => ({ ...layer, locked: true }));
  assert.deepEqual(layersIn(some, { x: 0, y: 0, width: 1000, height: 1000 }), []);
});

test("本来就在最上面的再置于顶层，还是原来的那一份", () => {
  const top = new Set([layers[0]?.id ?? ""]);
  assert.equal(arrange(layers, top, "front"), layers);
  assert.notEqual(arrange(layers, top, "back"), layers);
});
