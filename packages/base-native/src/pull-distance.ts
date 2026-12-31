// 下拉刷新里能算的部分：Android 上手指往下拖时撑开多少。test/ 里直接测。手势回调里也要调用，所以是 worklet。

/** Android 上手指走多少、内容走多少，和 iOS 的手感接近 */
const RESISTANCE = 0.5;

/**
 * 撑开多少，以及从手指的哪里开始算。translation 是手指往下走了多少，from 是上次算到的起点，
 * held 是已经撑开的，offset 是列表滚了多少。列表还没滚到顶，或者已经推回去了，都留给列表滚，下次从这里重新算
 */
export function pullDown({
  translation,
  from,
  held,
  offset,
}: {
  translation: number;
  from: number;
  held: number;
  offset: number;
}): { held: number; from: number } {
  "worklet";
  const pulled = (translation - from) * RESISTANCE;
  if ((held === 0 && offset > 0) || pulled <= 0) return { held: 0, from: translation };
  return { held: pulled, from };
}
