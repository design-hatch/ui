import assert from "node:assert/strict";
import { test } from "node:test";
import {
  columnsThatFit,
  indexesIn,
  type Layout,
  layoutOf,
  place,
  reach,
  rectOf,
  rowNear,
  scrollToShow,
  step,
  totalHeight,
  visibleRange,
} from "../registry/desktop/ui/parts/list-geometry.ts";

const never = () => false;
/** 两组，一组 5 个、一组 4 个，一行 3 个 */
const GRID = layoutOf(
  {
    min: 100,
    height: 80,
    gap: 10,
    side: 20,
    top: 8,
    bottom: 12,
    sectionGap: 16,
    sections: [
      { header: 32, count: 5 },
      { header: 32, count: 4 },
    ],
  },
  380,
  9,
);

test("一行一项：高度、间隔、上下留白都算进去", () => {
  const rows = layoutOf({ height: 32, gap: 2, top: 4, bottom: 8 }, 300, 10);
  assert.equal(rows.columns, 1);
  assert.equal(totalHeight(rows), 4 + 10 * 32 + 9 * 2 + 8);
  assert.equal(rectOf(rows, 3)?.top, 4 + 3 * 34);
  assert.equal(rectOf(rows, 10), undefined);
  assert.equal(totalHeight(layoutOf({ height: 32, top: 4, bottom: 8 }, 300, 0)), 12);
});

test("宫格：一行放得下几个就几个，剩下的宽度平均分", () => {
  assert.equal(columnsThatFit(464, 144, 16), 3);
  assert.equal(columnsThatFit(463, 144, 16), 2);
  assert.equal(columnsThatFit(20, 144, 16), 1);
  assert.equal(GRID.columns, 3);
  assert.equal(GRID.width, Math.floor((340 - 20) / 3));
  // 比最窄的还窄时，一行一个，不会算出负的
  assert.equal(layoutOf({ min: 144, height: 80 }, 0, 4).width, 1);
  assert.equal(layoutOf({ min: 100, height: (width) => width / 2 }, 320, 4).height, 53);
});

test("分组：标题占的高度、组和组的间隔", () => {
  const [first, second] = place(GRID);
  assert.deepEqual([first?.top, first?.body, first?.bottom], [8, 40, 40 + 80 * 2 + 10]);
  assert.equal(second?.top, 210 + 16);
  assert.equal(second?.first, 5);
  assert.equal(totalHeight(GRID), (second?.bottom ?? 0) + 12);
});

test("上下键去紧挨着的那一行的同一列，那一行不够长就去最后一个，跨组也一样", () => {
  // 0 1 2 / 3 4 ‖ 5 6 7 / 8
  assert.equal(step(GRID, 1, "down", 0), 4);
  assert.equal(step(GRID, 2, "down", 0), 4);
  assert.equal(step(GRID, 4, "down", 0), 6);
  assert.equal(step(GRID, 5, "up", 0), 3);
  assert.equal(step(GRID, 7, "up", 0), 4);
  assert.equal(step(GRID, 7, "down", 0), 8);
  assert.equal(step(GRID, 8, "down", 0), 8);
  assert.equal(step(GRID, 0, "up", 0), 0);
  assert.equal(step(GRID, 4, "right", 0), 5);
  assert.equal(step(GRID, 0, "left", 0), 0);
  assert.equal(step(GRID, 4, "home", 0), 0);
  assert.equal(step(GRID, 4, "end", 0), 8);
});

test("翻页比看得见的少一行，翻过去还看得到原来那一行", () => {
  const rows = layoutOf({ height: 30, gap: 2 }, 300, 100);
  assert.equal(step(rows, 10, "pageDown", 320), 19);
  assert.equal(step(rows, 10, "pageUp", 320), 1);
  assert.equal(step(rows, 3, "pageUp", 320), 0);
  // 矮得只放得下一行，也要能翻
  assert.equal(step(rows, 3, "pageDown", 20), 4);
});

test("跳过禁用的；那个方向没有能停的就不动", () => {
  const rows = layoutOf({ height: 30 }, 300, 8);
  const blocked = (index: number) => [0, 3, 4, 7].includes(index);
  assert.equal(reach(rows, 2, "down", 0, blocked), 5);
  assert.equal(reach(rows, 5, "up", 0, blocked), 2);
  assert.equal(reach(rows, 6, "down", 0, blocked), 6);
  assert.equal(reach(rows, 1, "up", 0, blocked), 1);
  assert.equal(reach(rows, 5, "home", 0, blocked), 1);
  assert.equal(reach(rows, 2, "end", 0, blocked), 6);
  // 翻到禁用的，先接着往下找，没有了再往回
  assert.equal(reach(rows, 1, "pageDown", 90, blocked), 5);
  assert.equal(reach(rows, 5, "pageDown", 900, blocked), 6);
  assert.equal(
    reach(rows, 2, "down", 0, () => true),
    2,
  );
  assert.equal(reach(rows, 2, "down", 0, never), 3);
});

test("看得全就不滚；第一行、最后一行连着留白一起露出来，表头不会盖住", () => {
  const rows = layoutOf({ height: 30, top: 10, bottom: 20 }, 300, 100);
  assert.equal(scrollToShow(rows, 5, 100, 200), 100);
  assert.equal(scrollToShow(rows, 1, 100, 200), 40);
  assert.equal(scrollToShow(rows, 1, 100, 200, 36), 4);
  assert.equal(scrollToShow(rows, 0, 100, 200), 0);
  assert.equal(scrollToShow(rows, 0, 100, 200, 36), -36);
  assert.equal(scrollToShow(rows, 10, 0, 200), 10 + 11 * 30 - 200);
  assert.equal(scrollToShow(rows, 99, 0, 200), totalHeight(rows) - 200);
  // 比看得见的还高，先看得到上边
  assert.equal(scrollToShow(rows, 5, 0, 20), 160);
});

test("有间隔的，连着间隔露出一点，描在外面的焦点不会被切掉", () => {
  const cards = layoutOf({ height: 100, gap: 12, top: 16, bottom: 16 }, 300, 20);
  // 第 6 项从 576 到 676
  assert.equal(scrollToShow(cards, 5, 0, 300), 680 - 300);
  assert.equal(scrollToShow(cards, 5, 900, 300), 572);
  assert.equal(scrollToShow(cards, 5, 900, 300, 40), 532);
  assert.equal(scrollToShow(cards, 5, 500, 300), 500);
  // 间隔只有 2 的，最多露 2
  const rows = layoutOf({ height: 30, gap: 2 }, 300, 20);
  assert.equal(scrollToShow(rows, 5, 0, 100), 5 * 32 + 30 + 2 - 100);
  // 刚好放得下一项时，先保证这一项看得全
  assert.equal(scrollToShow(cards, 5, 0, 100), 576);
});

test("随机排法：框住的、看得见的、上下键去的，和一个个比出来的一样", () => {
  let seed = 3;
  const random = (count: number) =>
    ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) >> 8) % count;
  for (let round = 0; round < 300; round++) {
    const layout: Layout = {
      columns: 1 + random(5),
      width: 40 + random(120),
      height: 20 + random(100),
      gapX: random(17),
      gapY: random(17),
      top: random(20),
      left: random(20),
      bottom: random(20),
      sectionGap: random(20),
      sections: Array.from({ length: 1 + random(5) }, () => ({
        header: random(2) * 32,
        count: random(14),
      })),
    };
    const count = layout.sections.reduce((total, section) => total + section.count, 0);
    const rects = Array.from({ length: count }, (_, index) => {
      const rect = rectOf(layout, index);
      assert.ok(rect);
      return rect;
    });
    const touching = (area: { left?: number; top: number; width?: number; height: number }) =>
      rects.flatMap((rect, index) =>
        rect.top <= area.top + area.height &&
        rect.top + rect.height >= area.top &&
        (area.left === undefined ||
          area.width === undefined ||
          (rect.left <= area.left + area.width && rect.left + rect.width >= area.left))
          ? [index]
          : [],
      );
    const area = {
      left: random(500) - 50,
      top: random(1200) - 100,
      width: random(400),
      height: random(500),
    };
    assert.deepEqual(indexesIn(layout, area), touching(area));
    const rows = touching({ top: area.top, height: area.height });
    assert.deepEqual(visibleRange(layout, area.top, area.height, 0), {
      from: rows[0] ?? 0,
      to: (rows.at(-1) ?? -1) + 1,
    });
    rects.forEach((here, index) => {
      /** 紧挨着的一行里同一列的，没有就是最后一个 */
      const beside = (others: typeof rects, top: number | undefined) => {
        const row = others.filter((rect) => rect.top === top);
        return rects.indexOf(row.find(({ left }) => left === here.left) ?? row.at(-1) ?? here);
      };
      const below = rects.filter(({ top }) => top > here.top);
      const above = rects.filter(({ top }) => top < here.top);
      assert.equal(step(layout, index, "down", 0), beside(below, below[0]?.top));
      assert.equal(step(layout, index, "up", 0), beside(above, above.at(-1)?.top));
      const viewport = layout.height + 60;
      const top = scrollToShow(layout, index, random(900), viewport, 40);
      assert.ok(here.top >= top + 40 && here.top + here.height <= top + viewport);
    });
  }
});

test("点在两行中间的缝里，算近的那一行；最后一行下面、分组标题那里不算", () => {
  const rows = layoutOf({ height: 32, gap: 2, top: 4, bottom: 40 }, 300, 3);
  // 第一行 4 到 36，第二行 38 到 70，第三行 72 到 104
  assert.equal(rowNear(rows, 36.5), 0);
  assert.equal(rowNear(rows, 37.5), 1);
  assert.equal(rowNear(rows, 71.5), 2);
  assert.equal(rowNear(rows, 104), undefined);
  assert.equal(rowNear(rows, 140), undefined);
  assert.equal(rowNear(layoutOf({ height: 32, gap: 2 }, 300, 0), 0), undefined);
  const grouped = layoutOf(
    {
      height: 32,
      gap: 2,
      sectionGap: 8,
      sections: [2, 0, 2].map((count) => ({ header: 28, count })),
    },
    300,
    4,
  );
  const [first, , third] = place(grouped);
  assert.equal(rowNear(grouped, (first?.bottom ?? 0) - 33), 0);
  assert.equal(rowNear(grouped, (first?.bottom ?? 0) + 4), undefined);
  assert.equal(rowNear(grouped, (third?.top ?? 0) + 14), undefined);
  assert.equal(rowNear(grouped, (third?.body ?? 0) + 33.5), 3);
});
