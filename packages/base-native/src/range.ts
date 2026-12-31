// 几个手势共用的两个小算法，不对外。手势回调里也要调用，所以都是 worklet。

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
