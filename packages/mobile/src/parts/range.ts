/*
 * 几个组件共用的数值计算。
 *
 * 手势回调里也要调用，那些回调不在 JS 线程上运行，所以这里的函数都要写 "worklet"。
 */

/** 夹在 min 和 max 之间 */
export function clamp(value: number, min: number, max: number): number {
  "worklet";
  return Math.min(max, Math.max(min, value));
}
