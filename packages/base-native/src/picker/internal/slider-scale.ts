// 滑块里能算的部分：落在哪一格、圆钮在哪、碰到的是哪一个。不引用会在 Node 里加载不了的包，test/ 里直接测。
// 手势回调里也要调用，所以都是 worklet。

export type SliderScale = { min: number; max: number; step: number };

/** 落到最近的一格，不超出两头 */
export function snapToStep(value: number, { min, max, step }: SliderScale): number {
  "worklet";
  const stepped = min + Math.round((value - min) / step) * step;
  // 去掉 0.1 + 0.2 这类小数误差
  return Math.min(max, Math.max(min, Math.round(stepped * 1e6) / 1e6));
}

/** 第 index 个最多能到哪里：范围的两个可以靠在一起，不能互相越过 */
export function limitsOf(
  index: number,
  all: readonly number[],
  from: number,
  to: number,
): readonly [number, number] {
  "worklet";
  return [index > 0 ? (all[index - 1] ?? from) : from, all[index + 1] ?? to];
}

/** 圆钮的直径和轨道有多宽。能走的距离是轨道去掉所有圆钮，两个圆钮靠在一起时值相等 */
export type SliderTrack = { width: number; knob: number; ratios: readonly number[] };

/** 第 index 个圆钮的中心在哪 */
export function knobCenter(index: number, { width, knob, ratios }: SliderTrack): number {
  "worklet";
  return (index + 0.5) * knob + (ratios[index] ?? 0) * (width - ratios.length * knob);
}

/** 点在 x 时动的是哪一个圆钮：离得近的，一样近时是前一个 */
export function nearestKnob(x: number, track: SliderTrack): number {
  "worklet";
  if (track.ratios.length < 2) return 0;
  return Math.abs(x - knobCenter(1, track)) < Math.abs(x - knobCenter(0, track)) ? 1 : 0;
}

/** 第 index 个圆钮的中心放到 x 时走到了哪里，从 0 到 1，不越过另一个 */
export function ratioAt(index: number, x: number, track: SliderTrack): number {
  "worklet";
  const { width, knob, ratios } = track;
  const [from, to] = limitsOf(index, ratios, 0, 1);
  const ratio = (x - (index + 0.5) * knob) / Math.max(1, width - ratios.length * knob);
  return Math.min(to, Math.max(from, ratio));
}

/** 读屏调一次变多少：全程的一成，格子更大时调一格 */
export function spokenStep({ min, max, step }: SliderScale): number {
  return Math.max(step, Math.round((max - min) / 10 / step) * step);
}
