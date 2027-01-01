export type Rect = { left: number; top: number; width: number; height: number };

// 大小固定的行、格子排在哪里。要用位置的都从这里算，不用去页面上量，
// 没画出来的也算得到。不依赖界面，测试直接加载这个文件

/** 一组：上面的标题占多高，下面有几项。没有分组的就是一组，标题高 0 */
export type Section = { header: number; count: number };

/** 怎么排。写了 min 是宫格，一行放得下几个就几个；不写就是一行一项 */
export type Shape = {
  /** 一项多高。跟着宽度变的写成函数，例如 16:9 的封面加一行名称 */
  height: number | ((width: number) => number);
  /** 项和项之间 */
  gap?: number;
  /** 宫格里一项最窄多少，剩下的宽度平均分 */
  min?: number;
  /** 第一项上面、最后一项下面、左右两边留多少 */
  top?: number;
  bottom?: number;
  side?: number;
  /** 分组。不写就是一组 */
  sections?: readonly Section[];
  /** 组和组之间 */
  sectionGap?: number;
};

/** 算好的排法，单位都是像素。列表、表格、树是一列，宫格是几列 */
export type Layout = {
  columns: number;
  width: number;
  height: number;
  gapX: number;
  gapY: number;
  /** 四周留多少，第一项从这里开始 */
  top: number;
  left: number;
  bottom: number;
  sections: readonly Section[];
  sectionGap: number;
};

export type Move = "up" | "down" | "left" | "right" | "pageUp" | "pageDown" | "home" | "end";

/** 一组的位置：top 是标题的上边，body 是第一行的上边，bottom 是最后一行的下边 */
export type PlacedSection = Section & {
  first: number;
  rows: number;
  top: number;
  body: number;
  bottom: number;
};

/** 一行一项时，行的宽度由样式撑满，这里不用知道。写得很宽，横着框到哪里都算碰到 */
const WIDE = 1e7;

/** 一行放得下几个，最少一个 */
export const columnsThatFit = (width: number, min: number, gap: number): number =>
  Math.max(1, Math.floor((width + gap) / (min + gap)));

/** 照外面的宽度排开 */
export function layoutOf(shape: Shape, width: number, count: number): Layout {
  const { height, gap = 0, min, top = 0, bottom = 0, side = 0, sectionGap = 0 } = shape;
  const room = Math.max(0, width - side * 2);
  const columns = min === undefined ? 1 : columnsThatFit(room, min, gap);
  const each = min === undefined ? WIDE : Math.max(1, (room - gap * (columns - 1)) / columns);
  return {
    columns,
    width: each,
    height: typeof height === "number" ? height : Math.round(height(each)),
    gapX: gap,
    gapY: gap,
    top,
    left: side,
    bottom,
    sections: shape.sections ?? [{ header: 0, count }],
    sectionGap,
  };
}

const cache = new WeakMap<Layout, readonly PlacedSection[]>();

/** 每一组从哪里开始、到哪里结束。分组标题照它画 */
export function sectionsOf(layout: Layout): readonly PlacedSection[] {
  const known = cache.get(layout);
  if (known) return known;
  const { columns, height, gapY, sectionGap } = layout;
  let first = 0;
  let top = layout.top;
  const placed = layout.sections.map(({ header, count }) => {
    const rows = Math.ceil(count / columns);
    const body = top + header;
    const bottom = body + (rows === 0 ? 0 : rows * (height + gapY) - gapY);
    const own = { header, count, first, rows, top, body, bottom };
    first += count;
    top = bottom + sectionGap;
    return own;
  });
  cache.set(layout, placed);
  return placed;
}

const countOf = (layout: Layout) => layout.sections.reduce((total, { count }) => total + count, 0);

export const totalHeight = (layout: Layout): number =>
  (sectionsOf(layout).at(-1)?.bottom ?? layout.top) + layout.bottom;

const homeOf = (layout: Layout, index: number) =>
  sectionsOf(layout).find(({ first, count }) => index >= first && index < first + count);

export function rectOf(layout: Layout, index: number): Rect | undefined {
  const { columns, width, height, gapX, gapY, left } = layout;
  const home = homeOf(layout, index);
  if (!home) return undefined;
  const at = index - home.first;
  return {
    left: left + (at % columns) * (width + gapX),
    top: home.body + Math.floor(at / columns) * (height + gapY),
    width,
    height,
  };
}

/** 和这块地方碰到的有哪些，按先后。框选和滚动时画哪几行都用它 */
export function indexesIn(layout: Layout, area: Rect): number[] {
  const { columns, width, height, gapX, gapY, left } = layout;
  const hit: number[] = [];
  const bounds = (from: number, size: number, start: number, item: number, gap: number) => [
    Math.max(0, Math.ceil((from - start - item) / (item + gap))),
    Math.floor((from + size - start) / (item + gap)),
  ];
  const [firstColumn = 0, lastColumn = 0] = bounds(area.left, area.width, left, width, gapX);
  for (const { first, count, body, bottom, rows } of sectionsOf(layout)) {
    if (bottom < area.top || body > area.top + area.height) continue;
    const [firstRow = 0, lastRow = 0] = bounds(area.top, area.height, body, height, gapY);
    for (let row = firstRow; row <= Math.min(lastRow, rows - 1); row++)
      for (let column = firstColumn; column <= Math.min(lastColumn, columns - 1); column++) {
        const index = row * columns + column;
        if (index < count) hit.push(first + index);
      }
  }
  return hit;
}

/** 两行中间的缝算哪一行的：离得近的那一行。分组标题那里、最后一行下面都不算 */
export function rowNear(layout: Layout, y: number): number | undefined {
  const { left, gapY } = layout;
  if (y >= (sectionsOf(layout).at(-1)?.bottom ?? 0)) return undefined;
  return indexesIn(layout, { left, width: 1, top: y - gapY / 2, height: gapY })[0];
}

/** 现在要画哪些，从 from 到 to，to 不算。上下各多画 extra */
export function visibleRange(layout: Layout, top: number, viewport: number, extra = 300) {
  const area = { left: 0, width: WIDE, top: top - extra, height: viewport + extra * 2 };
  const hit = indexesIn(layout, area);
  return { from: hit[0] ?? 0, to: (hit.at(-1) ?? -1) + 1 };
}

/** 从第 index 项按一下方向键到哪一项。到头了就是它自己 */
export function step(layout: Layout, index: number, to: Move, viewport: number): number {
  const last = countOf(layout) - 1;
  const home = homeOf(layout, index);
  if (!home) return Math.max(0, Math.min(index, last));
  const { columns, height, gapY } = layout;
  if (to === "home") return 0;
  if (to === "end") return last;
  if (to === "left") return Math.max(0, index - 1);
  if (to === "right") return Math.min(last, index + 1);
  if (to === "pageUp" || to === "pageDown") {
    const rows = Math.max(1, Math.floor(viewport / (height + gapY)) - 1);
    let at = index;
    for (let turn = 0; turn < rows; turn++)
      at = step(layout, at, to === "pageUp" ? "up" : "down", 0);
    return at;
  }
  const at = index - home.first;
  const column = at % columns;
  const next = at + (to === "down" ? columns : -columns);
  if (next >= 0 && next < home.count) return home.first + next;
  // 下面那一行不满：还有一行就去它的最后一个
  if (to === "down" && Math.floor(at / columns) < home.rows - 1) return home.first + home.count - 1;
  const filled = sectionsOf(layout).filter((other) => other.count > 0);
  const other = filled[filled.indexOf(home) + (to === "down" ? 1 : -1)];
  if (!other) return index;
  const row = to === "down" ? 0 : (other.rows - 1) * columns;
  return other.first + Math.min(row + column, other.count - 1);
}

/** 停在禁用的上面时接着往哪边找 */
const ONWARD: Record<Move, Move> = {
  up: "up",
  down: "down",
  left: "left",
  right: "right",
  pageUp: "up",
  pageDown: "down",
  home: "right",
  end: "left",
};
const BACK: Partial<Record<Move, Move>> = { pageUp: "down", pageDown: "up" };

/** 和 step 一样，跳过禁用的。那个方向再没有能停的，就不动 */
export function reach(
  layout: Layout,
  index: number,
  to: Move,
  viewport: number,
  blocked: (index: number) => boolean,
): number {
  const landed = step(layout, index, to, viewport);
  const look = (from: number, toward: Move) => {
    let at = from;
    while (blocked(at)) {
      const next = step(layout, at, toward, 0);
      if (next === at) return undefined;
      at = next;
    }
    return at;
  };
  const back = BACK[to];
  return look(landed, ONWARD[to]) ?? (back && look(landed, back)) ?? index;
}

/** 焦点描边最多描到外面 4 */
const OUTLINE = 4;

/**
 * 滚到哪里才看得全这一项，已经看得全就是现在的位置。headerHeight 是吸在顶上的表头、分组标题有多高。
 * 有间隔时连着间隔露出一点，描在外面的焦点才不会被切掉；
 * 第一行、最后一行放得下时，连着外面的留白一起露出来
 */
export function scrollToShow(
  layout: Layout,
  index: number,
  top: number,
  viewport: number,
  headerHeight = 0,
): number {
  const rect = rectOf(layout, index);
  if (!rect) return top;
  const filled = sectionsOf(layout).filter(({ count }) => count > 0);
  const end = rect.top + rect.height;
  const spare = Math.min(layout.gapY, OUTLINE);
  const start = rect.top === filled[0]?.body ? 0 : rect.top - spare;
  const bottom = end === filled.at(-1)?.bottom ? totalHeight(layout) : end + spare;
  const roomy = Math.min(Math.max(top, bottom - viewport), start - headerHeight);
  // 比看得见的还高时，先保证看得到上边
  return Math.min(Math.max(roomy, end - viewport), rect.top - headerHeight);
}

type Link = { index: number; now: number; back: Link | undefined };

/** 没有挪过位置的：从原来的里面挑出最多的几项，它们现在的先后和原来一样 */
function unmoved(to: readonly (number | undefined)[]): ReadonlySet<number> {
  /** 第 n 个是接成 n + 1 项时的最后一项，留着排得最靠前的，后面才好接 */
  const ends: Link[] = [];
  to.forEach((now, index) => {
    if (now === undefined) return;
    let low = 0;
    for (let high = ends.length; low < high;) {
      const middle = (low + high) >> 1;
      if ((ends[middle] as Link).now < now) low = middle + 1;
      else high = middle;
    }
    ends[low] = { index, now, back: ends[low - 1] };
  });
  const same = new Set<number>();
  for (let link = ends.at(-1); link; link = link.back) same.add(link.index);
  return same;
}

/**
 * 内容换了、排法变了以后滚到哪里，正看着的几项才不会跳。moved 是原来的第几项现在排在第几，没有了的是 undefined。
 * 看着的第一项没有了，或者单独挪走了，它后面的补上来。一项都不剩的是换了另一份，从头看起。
 * anchor 也是原来的第几项，它看得见时就按它，变了以后还看得全。宫格变窄时传正停着的那一项
 */
export function scrollToStay(
  before: Layout,
  after: Layout,
  moved: (index: number) => number | undefined,
  top: number,
  viewport: number,
  headerHeight = 0,
  anchor?: number,
): number {
  const edge = top + headerHeight;
  const first = rectOf(before, 0);
  const atTop = !first || edge <= first.top;
  const seen = indexesIn(before, {
    left: 0,
    width: WIDE,
    top: edge,
    height: viewport - headerHeight,
  });
  /** 原来的第 from 项现在排在 to，它还在画面上原来的地方 */
  const follow = (from: number, to: number) => {
    const [was, now] = [rectOf(before, from), rectOf(after, to)];
    return was && now ? top + now.top - was.top : top;
  };
  const held = anchor !== undefined && seen.includes(anchor) ? moved(anchor) : undefined;
  if (anchor !== undefined && held !== undefined)
    return scrollToShow(after, held, atTop ? top : follow(anchor, held), viewport, headerHeight);
  // 停在最上面的不动，新来的才看得到
  if (atTop) return top;
  const to = Array.from({ length: countOf(before) }, (_, index) => moved(index));
  const left = to.filter((index) => index !== undefined).length;
  if (left === 0) return scrollToShow(after, 0, top, viewport, headerHeight);
  const same = unmoved(to);
  // 重新排过序的，没有哪里还算原来的地方
  if (same.size * 2 < left) return top;
  // 宫格看这一行中间的那个：前面少了一个时，不会整行往上挪
  const from = seen[before.columns >> 1] ?? seen[0] ?? to.length;
  return follow(from, to.find((_, index) => index >= from && same.has(index)) ?? -1);
}
