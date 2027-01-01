/*
 * 基础库各分类共用的数值计算，不对外。
 *
 * 手势回调里也要调用，那些回调不在 JS 线程上运行，所以这里的函数都要写 "worklet"。
 */

/** 夹在 min 和 max 之间 */
export function clamp(value: number, min: number, max: number): number {
  "worklet";
  return Math.min(max, Math.max(min, value));
}

/** 超出范围的部分打三折，拉过了头越拉越紧 */
export function resist(value: number, min: number, max: number): number {
  "worklet";
  const inside = clamp(value, min, max);
  return inside + (value - inside) * 0.3;
}
