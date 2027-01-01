/*
 * 索引条上，手指的位置对应哪一项。
 *
 * 只有计算，test/ 里直接测。手势回调里也要调用，所以这里的函数都要写 "worklet"。
 */

export type IndexAtParams = {
  /** 整条的高度 */
  height: number;
  /** 上下各留的空 */
  padding: number;
  /** 一共几项 */
  count: number;
};

/** 手指在 y 时是第几项，超出两头按头尾算。height 是整条的高度，padding 是上下各留的空 */
export function indexAt(y: number, { height, padding, count }: IndexAtParams): number {
  "worklet";
  const each = (height - padding * 2) / count;
  return Math.min(count - 1, Math.max(0, Math.floor((y - padding) / each)));
}
