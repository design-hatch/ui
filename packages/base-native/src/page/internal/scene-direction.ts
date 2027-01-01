/*
 * 在几页之间换时，新页面从哪边进来。
 *
 * 只有计算，不引用会在 Node 里加载不了的包，所以 test/ 里能直接测。
 */

/** 1 是换到了右边的一项，新页面从右边进来；-1 是左边。没变、或者原来的那一页已经不在了是 0，不移动 */
export function sceneDirection<Value>(values: readonly Value[], from: Value, to: Value): number {
  const start = values.indexOf(from);
  const end = values.indexOf(to);
  return start < 0 || end < 0 ? 0 : Math.sign(end - start);
}
