// 轮播里能算的部分：每一张停在哪、现在翻到了第几张。不引用会在 Node 里加载不了的包，test/ 里直接测。

/** 把第几张收到 0 和最后一张之间，一张都没有时是 0 */
export function clampPage(page: number, count: number): number {
  return Math.max(0, Math.min(page, count - 1));
}

/** 每一张停住时滚到哪里。最后一张靠右停，右边不留一块空 */
export function carouselStops({
  count,
  width,
  slide,
  gap,
  margin,
}: {
  count: number;
  /** 整个轮播多宽 */
  width: number;
  /** 一张多宽 */
  slide: number;
  /** 两张之间的距离 */
  gap: number;
  /** 第一张离左边、最后一张离右边的距离 */
  margin: number;
}): number[] {
  const step = slide + gap;
  const end = Math.max(0, margin * 2 + step * (count - 1) + slide - width);
  return Array.from({ length: count }, (_, page) => Math.min(page * step, end));
}
