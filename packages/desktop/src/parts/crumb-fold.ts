const MOST = 4;

// 面包屑收起哪几级，不依赖界面，测试直接加载这个文件

/** 按级数收：超过 4 级只留第一级和最后两级。返回第一级后面收起几级 */
export const foldByCount = (count: number) => (count > MOST ? count - 3 : 0);

/** 收到只剩第一级、省略号和当前的一级，名称都截到最短时有多宽。each 是每一级最窄多少 */
export function leastWidth(
  each: readonly number[],
  { step, more }: { step: number; more: number },
): number {
  const [first = 0] = each;
  const ends = each.length > 1 ? first + step + (each.at(-1) ?? 0) : first;
  return each.length > 2 ? ends + step + more : ends;
}

export type FoldByWidthParams = {
  room: number;
  /** 两级之间的分隔占多宽 */
  step: number;
  /** 省略号占多宽 */
  more: number;
  /** 已经有省略号了 */
  folded: boolean;
};

/**
 * 按宽度再收：放不下时，从第一级后面一级一级收进去，第一级和当前的一级总是留着。
 * widths 是按级数收过以后还露着的几级，返回还要再收几级
 */
export function foldByWidth(
  widths: readonly number[],
  { room, step, more, folded }: FoldByWidthParams,
): number {
  const most = Math.max(widths.length - 2, 0);
  for (let hidden = 0; hidden < most; hidden += 1) {
    const shown = [widths[0] ?? 0, ...widths.slice(1 + hidden)];
    if (folded || hidden > 0) shown.push(more);
    const whole = shown.reduce((sum, width) => sum + width, 0) + (shown.length - 1) * step;
    // 量出来的宽度有小数，差一点点不算放不下
    if (whole <= room + 1) return hidden;
  }
  return most;
}
