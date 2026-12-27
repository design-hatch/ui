const plain = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
// 图表里不依赖界面的计算。这个文件不引用别的部件，测试才能直接加载
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 });
// 不到 1 的留两位有效数字，不然 0.0031 会写成 0，0.025 会写成 0.03
const small = new Intl.NumberFormat("en-US", { maximumSignificantDigits: 2 });

/** 9860 → 9,860 */
export const formatNumber = (value: number) => (Math.abs(value) < 1 ? small : plain).format(value);
/** 9000 → 9K，纵轴的刻度用 */
export const formatCompact = (value: number) =>
  (Math.abs(value) < 1 ? small : compact).format(value);

/** 一个数，或者没有。接口给的 null、NaN 都当成没有 */
export function numberOf(row: object, key: string): number | null {
  const value: unknown = (row as Record<string, unknown>)[key];
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/** 占多少。total 是 0 时没有意义，返回 null。很小但不是 0 的不写成 0%，差一点到顶的不写成 100% */
export function formatPercent(part: number, total: number): string | null {
  if (!(total > 0)) return null;
  const percent = (part / total) * 100;
  if (percent > 0 && percent < 0.1) return "<0.1%";
  if ((percent > 0 && percent < 1) || (percent > 99 && percent < 100))
    return `${Math.floor(percent * 10) / 10}%`;
  return `${Math.round(percent)}%`;
}

const STEPS = [1, 2, 2.5, 3, 4, 5, 6, 8];

/**
 * 纵轴的刻度，从小到大，一定包含 0。分 3 到 4 格，挑顶上空得最少的一种。
 * headroom 是最大值上面至少要空出的比例，写数值用；数据都是整数时，刻度也是整数
 */
export function niceTicks(values: readonly number[], headroom = 0): number[] {
  const max = Math.max(0, ...values);
  const min = Math.min(0, ...values);
  const top = max * (1 + headroom);
  const bottom = min * (1 + headroom);
  if (top === bottom) return [0, 1];
  const whole = values.every(Number.isInteger);
  const base = 10 ** Math.floor(Math.log10((top - bottom) / 4));
  const choices = [base, base * 10, base * 100]
    .flatMap((unit) => STEPS.map((step) => tidy(step * unit)))
    .filter((step) => !whole || Number.isInteger(step))
    .map((step) => {
      // 除法会多出一点点零头，先抹掉再取整
      const from = Math.floor(tidy(bottom / step));
      const to = Math.ceil(tidy(top / step));
      return { step, from, count: to - from };
    })
    .filter(({ count }) => count <= 4);
  // 数很小又要整数时，分不到 3 格
  const enough = choices.filter(({ count }) => count >= 3);
  const [first, ...rest] = enough.length > 0 ? enough : choices.slice(0, 1);
  if (!first) return [0, tidy(top)];
  const { step, from, count } = rest.reduce(
    (best, next) => (tidy(next.step * next.count) < tidy(best.step * best.count) ? next : best),
    first,
  );
  return Array.from({ length: count + 1 }, (_, index) => tidy((from + index) * step));
}

/** 抹掉小数相加多出来的零头，0.30000000000000004 → 0.3 */
export const tidy = (value: number) => Number(value.toPrecision(12)) || 0;

/** 估一行 12 号字有多宽：汉字 12，其他最多 8。画之前就要知道，来不及量 */
export const textWidth = (text: string) =>
  Array.from(text).reduce((width, char) => width + (char > "\u2e7f" ? 12 : 8), 0);

/**
 * 横轴放得下哪几个文字：每隔几个写一个，从最后一个往前数，最新的一定写着。
 * band 是相邻两个的距离
 */
export function visibleTicks(texts: readonly string[], band: number): number[] {
  const widest = Math.max(0, ...texts.map(textWidth));
  const every = band > 0 ? Math.max(1, Math.ceil((widest + 8) / band)) : texts.length;
  const last = texts.length - 1;
  return texts.map((_, index) => index).filter((index) => (last - index) % every === 0);
}

/**
 * 线尾的数值写在哪里。points 是各条线最后一点的纵坐标，返回数值正中的纵坐标。
 * 最上面的写在点的上方，其他的写在下方，挨着的往下错开，都不出上下边
 */
export function spreadLabels(
  points: readonly number[],
  { top, bottom, falling = false }: { top: number; bottom: number; falling?: boolean },
): number[] {
  const order = points.map((_, index) => index).sort((a, b) => points[a]! - points[b]!);
  const result = [...points];
  let previous = -Infinity;
  order.forEach((index, rank) => {
    const point = points[index]!;
    // 只有一条线、又是往下走的，上方会压到线
    const above = rank === 0 && !(falling && points.length === 1);
    const wanted = above ? point - 16 : point + 18;
    previous = Math.max(wanted, previous + LINE, top);
    result[index] = previous;
  });
  // 从下往上再排一遍，把挤出下边的推回来
  let next = bottom + LINE;
  for (const index of order.reverse()) {
    next = Math.min(result[index]!, next - LINE);
    result[index] = next;
  }
  return result;
}

/** 两个数值之间至少隔这么多 */
const LINE = 16;

/**
 * 环形图最多 max 块：留下最大的几块，仍按原来的先后，其余加起来并进“其他”。
 * 已经标了 other 的一直算在“其他”里。没有要并的，rest 是 null
 */
export function foldSlices<Item extends { value: number; other?: boolean }>(
  items: readonly Item[],
  max = 5,
): { shown: Item[]; rest: number | null } {
  const own = items.filter(({ other }) => !other);
  const fold = own.length < items.length || own.length > max;
  const top = new Set(
    [...own].sort((a, b) => sliceValue(b) - sliceValue(a)).slice(0, fold ? max - 1 : max),
  );
  return {
    shown: own.filter((item) => top.has(item)),
    rest: fold
      ? tidy(
          items
            .filter((item) => !top.has(item))
            .reduce((total, item) => total + sliceValue(item), 0),
        )
      : null,
  };
}

/** 占比不能是负的，没有数值的当成 0 */
export const sliceValue = ({ value }: { value: number }) =>
  Number.isFinite(value) ? Math.max(0, value) : 0;

/** 热力图分 count 级，0 最浅。有负数时从最小的开始分，没有时从 0 开始 */
export function levelOf(value: number, min: number, max: number, count = 5): number {
  const from = Math.min(0, min);
  if (max <= from) return 0;
  return Math.max(0, Math.min(count - 1, Math.ceil(((value - from) / (max - from)) * count) - 1));
}
