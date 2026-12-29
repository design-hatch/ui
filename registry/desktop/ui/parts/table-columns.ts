export type ColumnSize = {
  key: string;
  /** 不写的是名称这一列，撑满剩下的地方 */
  width?: number;
  /** 最窄多少 */
  minWidth?: number;
  /** 次要的列，放不下时先藏。都藏了还放不下，不标的也会从后往前藏 */
  minor?: boolean;
};

// 表格的列有多宽、窗口变窄时藏哪几列。不依赖界面，测试直接加载这个文件

/** 一般的列最窄多少，名称这一列最窄多少 */
export const MIN_WIDTH = 64;
export const MIN_NAME = 160;

const good = (width: number | undefined) =>
  width !== undefined && Number.isFinite(width) && width > 0 ? width : undefined;

/** 哪一列撑满：第一个没写宽度的；都写了就是第一列 */
export const stretchOf = (columns: readonly ColumnSize[]) =>
  (columns.find(({ width }) => width === undefined) ?? columns[0])?.key;

/** 这一列最窄多少 */
export const minOf = (column: ColumnSize, stretch: string | undefined) =>
  good(column.minWidth) ?? (column.key === stretch ? MIN_NAME : MIN_WIDTH);

/** 拖过的宽度，没拖过的用原来的。撑满的那一列算最窄 */
function wanted(
  column: ColumnSize,
  stretch: string | undefined,
  dragged: Readonly<Record<string, number>>,
) {
  const min = minOf(column, stretch);
  if (column.key === stretch) return min;
  return Math.max(min, good(dragged[column.key]) ?? good(column.width) ?? MIN_NAME);
}

/**
 * 现在画哪几列、各多宽。space 是去掉复选框列和操作列以后的宽度。
 * 放不下时从后往前藏次要的列，还放不下就一起收窄。都到最窄了还不够，不标次要的也从后往前藏，
 * 名称才留得住；只剩名称时它才变短
 */
export function columnWidths(
  columns: readonly ColumnSize[],
  space: number,
  dragged: Readonly<Record<string, number>> = {},
): { key: string; width: number }[] {
  const stretch = stretchOf(columns);
  const shown = columns.map((column) => ({
    key: column.key,
    minor: column.minor ?? false,
    min: minOf(column, stretch),
    width: wanted(column, stretch, dragged),
  }));
  const total = () => shown.reduce((sum, { width }) => sum + width, 0);
  while (total() > space) {
    const at = shown.findLastIndex(({ key, minor }) => minor && key !== stretch);
    if (at < 0) break;
    shown.splice(at, 1);
  }
  const least = () => shown.reduce((sum, { min }) => sum + min, 0);
  while (shown.length > 1 && least() > space)
    shown.splice(
      shown.findLastIndex(({ key }) => key !== stretch),
      1,
    );
  let over = total() - space;
  if (over > 0) {
    const others = shown.filter(({ key }) => key !== stretch);
    const slack = others.reduce((sum, { width, min }) => sum + width - min, 0);
    const share = slack > 0 ? Math.min(1, over / slack) : 0;
    for (const column of others) column.width -= Math.ceil((column.width - column.min) * share);
    over = total() - space;
  }
  return shown.map(({ key, width }) => ({
    key,
    // 多出来的都给名称；少了也从它这里扣，但不会窄到看不见
    width: key === stretch ? Math.max(MIN_WIDTH, width - over) : width,
  }));
}

/**
 * 各列已经一起收窄时，把 now 里看到的宽度定下来。不定的话，改了一列，别的列会重新分，
 * 拖的那条边就不跟着光标走。没有收窄的列不记，还是按原来的宽度
 */
export function holdColumns(
  columns: readonly ColumnSize[],
  now: readonly { key: string; width: number }[],
  dragged: Readonly<Record<string, number>>,
): Record<string, number> {
  const stretch = stretchOf(columns);
  const narrowed = now.filter(({ key, width }) => {
    const column = columns.find((item) => item.key === key);
    return key !== stretch && column && width !== wanted(column, stretch, dragged);
  });
  return { ...dragged, ...Object.fromEntries(narrowed.map(({ key, width }) => [key, width])) };
}

/** 按内容调宽时最宽多少：名称让到最窄为止，不把自己和别的列挤走 */
export function fitColumn(
  columns: readonly ColumnSize[],
  now: readonly { key: string; width: number }[],
  key: string,
  content: number,
): number {
  const stretch = stretchOf(columns);
  const widthOf = (one: string | undefined) => now.find((item) => item.key === one)?.width ?? 0;
  const name = columns.find((column) => column.key === stretch);
  const spare = name ? widthOf(stretch) - minOf(name, stretch) : 0;
  return Math.min(content, widthOf(key) + Math.max(0, spare));
}

/**
 * 拖动两列中间的那条边：一边变宽，另一边变窄，别的列不动，所以边一直在光标下面。
 * 返回新的宽度；两边有一边到最窄了就停住
 */
export function dragColumns(
  columns: readonly ColumnSize[],
  now: readonly { key: string; width: number }[],
  left: string,
  moved: number,
): Record<string, number> {
  const at = now.findIndex(({ key }) => key === left);
  const [a, b] = [now[at], now[at + 1]];
  if (!a || !b || !Number.isFinite(moved)) return {};
  const stretch = stretchOf(columns);
  const floor = ({ key, width }: { key: string; width: number }) => {
    const column = columns.find((item) => item.key === key);
    // 已经比最窄还窄的，不会一碰就跳宽
    return Math.min(width, column ? minOf(column, stretch) : MIN_WIDTH);
  };
  const by = Math.round(Math.min(Math.max(moved, floor(a) - a.width), b.width - floor(b)));
  return Object.fromEntries(
    [[a.key, a.width + by] as const, [b.key, b.width - by] as const].filter(
      ([key]) => key !== stretch,
    ),
  );
}
