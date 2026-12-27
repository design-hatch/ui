/** 范围：最小值和最大值 */
export type SliderRange = readonly [number, number];

/** 圆钮各在哪：不是数字的算最小值，超出的算最近的一头，写反的换过来。单值只有一个 */
export function sliderSpots(value: number | SliderRange, min: number, max: number): number[] {
  const top = Math.max(min, max);
  return (typeof value === "number" ? [value] : [...value])
    .map((one) => (Number.isNaN(one) ? min : Math.min(top, Math.max(min, one))))
    .sort((a, b) => a - b);
}

/** 按翻页键、按住 Shift 按方向键，一次走多远：全长的十分之一，凑成整格，最少一格 */
export function sliderLeap(min: number, max: number, step: number): number {
  return step * Math.max(1, Math.round((max - min) / 10 / step));
}
