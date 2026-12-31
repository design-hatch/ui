import assert from "node:assert/strict";
import { test } from "node:test";
import { loadBase } from "./base-native-source.ts";

const { itemAt, rowOffsets, rowUnder, SLOTS, wheelHeight, wheelLanding, wheelSpin } =
  await loadBase("wheel-math");

const rows = [52, 44, 36] as const;

test("看得见 5 行，每一行的中间离滚轮中间多远", () => {
  assert.equal(wheelHeight(rows), 212);
  assert.deepEqual(rowOffsets(rows), [0, 48, 88, 124]);
});

test("15 行循环着用，离中间最近的几项各有一行", () => {
  for (const position of [0, 7, 100]) {
    const items = Array.from({ length: SLOTS }, (_, slot) => itemAt(slot, position)).sort(
      (a, b) => a - b,
    );
    assert.equal(items[0], position - 7);
    assert.equal(items.at(-1), position + 7);
  }
});

test("点在哪一行上", () => {
  const cases = [
    [0, 0],
    [25, 0],
    [26, 1],
    [-69, -1],
    [70, 2],
    [-100, -2],
  ] as const;
  for (const [away, row] of cases) assert.equal(rowUnder(away, rows) + 0, row, String(away));
});

test("停着时点一下选中那一行；正在滚时点一下只是停住", () => {
  const base = { travel: 0, row: 2, position: 5, speed: 0, last: 20 };
  assert.deepEqual(wheelLanding({ ...base, grabbed: 5 }), { to: 7, tapped: true });
  assert.deepEqual(wheelLanding({ ...base, grabbed: 5.4, position: 5.4 }), {
    to: 5,
    tapped: false,
  });
  assert.equal(wheelLanding({ ...base, grabbed: 20 }).to, 20);
});

test("甩得越快滑得越远，不超出两头", () => {
  const base = { grabbed: 5, travel: 40, row: 0, position: 6, last: 20 };
  assert.equal(wheelLanding({ ...base, speed: 0 }).to, 6);
  assert.equal(wheelLanding({ ...base, speed: 20 }).to, 11);
  assert.equal(wheelLanding({ ...base, speed: 999 }).to, 20);
  assert.equal(wheelLanding({ ...base, speed: -999 }).to, 0);
});

test("剩下不到一行，或者要往回走时直接归位", () => {
  assert.equal(wheelSpin(0.4, 10, 44), undefined);
  assert.equal(wheelSpin(3, -10, 44), undefined);
  assert.equal(wheelSpin(5, 20, 44)?.friction, 4);
  // 快到头时刹得急，但有上限
  assert.equal(wheelSpin(2, 100, 44)?.friction, 12);
});
