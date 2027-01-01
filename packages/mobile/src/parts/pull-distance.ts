/*
 * Android 上下拉刷新时，手指走的路怎么变成撑开的距离。iOS 直接用系统的回弹，不经过这里。
 *
 * 只有计算，test/ 里直接测。手势回调里也要调用，所以这里的函数都要写 "worklet"。
 */

/** Android 上手指走多少、内容走多少，和 iOS 的手感接近 */
const RESISTANCE = 0.5;

export type PullDownParams = {
  /** 手指从按下起往下走了多少 */
  translation: number;
  /** 上次算到的起点：手指走到这里以后才算撑开 */
  from: number;
  /** 现在已经撑开多少 */
  held: number;
  /** 列表滚了多少，0 是在顶部 */
  offset: number;
};

export type PullDownResult = {
  /** 接下来撑开多少 */
  held: number;
  /** 新的起点，下次传回来 */
  from: number;
};

/**
 * 撑开多少，以及从手指的哪里开始算。translation 是手指往下走了多少，from 是上次算到的起点，
 * held 是已经撑开的，offset 是列表滚了多少。列表还没滚到顶，或者已经推回去了，都留给列表滚，下次从这里重新算
 */
export function pullDown({ translation, from, held, offset }: PullDownParams): PullDownResult {
  "worklet";
  const pulled = (translation - from) * RESISTANCE;
  if ((held === 0 && offset > 0) || pulled <= 0) return { held: 0, from: translation };
  return { held: pulled, from };
}
