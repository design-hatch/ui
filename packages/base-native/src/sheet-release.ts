// 拖动关闭里能算的部分：往外拖了多少、松手该不该关。不引用会在 Node 里加载不了的包，test/ 里直接测。
// 手势回调里也要调用，所以都是 worklet。

/** 面板贴着屏幕的哪条边，也就是从哪条边滑入、往哪条边拖是关闭 */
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

/** 松手以后该不该关。distance、velocity 是往外的，size 是面板在这个方向上有多大 */
export function shouldClose({
  distance,
  velocity,
  size,
}: {
  distance: number;
  velocity: number;
  size: number;
}): boolean {
  "worklet";
  // 往里推过了头再往外甩，面板其实没动过，不算
  return distance > 0 && (distance > size * FAR || velocity > FAST);
}
