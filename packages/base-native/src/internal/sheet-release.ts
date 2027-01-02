/*
 * 能拖着关的面板：手指走的路怎么分给面板和里面的列表，松手以后关不关。
 *
 * 只有计算，不引用会在 Node 里加载不了的包，所以 test/ 里能直接测。
 * 手势回调里也要调用，所以这里的函数都要写 "worklet"。
 */

/**
 * 面板贴着屏幕的哪条边，也就是从哪条边滑入、往哪条边拖是关闭
 *
 * - `bottom`：贴着底边，往下拖是关闭，例如底部弹层
 * - `top`：贴着顶边，往上拖是关闭
 * - `left`：贴着左边，往左拖是关闭，例如侧边抽屉
 * - `right`：贴着右边，往右拖是关闭
 */
export type SheetEdge = "bottom" | "top" | "left" | "right";

/** 拖过面板大小的几分之一，松手就关 */
const FAR = 1 / 3;

/** 往外甩得比这还快，没拖够也关，单位是每秒 */
const FAST = 800;

/** 面板是左右滑的，还是上下滑的 */
export function isSideways(edge: SheetEdge): boolean {
  "worklet";
  return edge === "left" || edge === "right";
}

/** 从手势的位移或速度里取出往屏幕外的那一份：往外是正的，往里是负的 */
export function outward(edge: SheetEdge, x: number, y: number): number {
  "worklet";
  const along = isSideways(edge) ? x : y;
  return edge === "bottom" || edge === "right" ? along : -along;
}

export type ShouldCloseParams = {
  /** 往外拖了多远 */
  distance: number;
  /** 松手时往外的速度，往里是负的 */
  velocity: number;
  /** 面板在拖动的方向上有多大 */
  size: number;
};

/** 松手以后该不该关。distance、velocity 是往外的，size 是面板在这个方向上有多大 */
export function shouldClose({ distance, velocity, size }: ShouldCloseParams): boolean {
  "worklet";
  // 往里推过了头再往外甩，面板其实没动过，不算
  return distance > 0 && (distance > size * FAR || velocity > FAST);
}

/** 一次拖动里已经分到哪了 */
export type SheetPull = {
  /** 手指往外走的里面，有多少是列表在滚，不算在面板上。只在按着列表拖时才会变 */
  taken: number;
  /** 面板被往外拖了多远，不小于 0 */
  pulled: number;
};

export type SplitPullParams = {
  /** 手指从按下起往外一共走了多远，往里是负的 */
  moved: number;
  /** 手指按在列表上。按在标题栏这些地方是假 */
  touchingList: boolean;
  /** 列表正好滚到顶 */
  atTop: boolean;
};

/**
 * 手指按着面板里的列表拖时，走过的路怎么分给列表和面板：
 * 列表没滚到顶、或者手指往里推，归列表；滚到顶以后再往外走的归面板。
 * 面板已经拖出来的，手指往回推先收面板，收完才轮到列表。
 * moved 是手指从按下起往外一共走了多远，往里是负的；touchingList 为假是按在列表外面，例如标题栏，全归面板
 */
export function splitPull(
  { taken, pulled }: SheetPull,
  { moved, touchingList, atTop }: SplitPullParams,
): SheetPull {
  "worklet";
  const listMoves = touchingList && pulled <= 0 && (!atTop || moved < taken);
  const next = listMoves ? moved : taken;
  return { taken: next, pulled: Math.max(0, moved - next) };
}
