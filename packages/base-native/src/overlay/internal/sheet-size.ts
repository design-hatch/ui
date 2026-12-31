// 底部面板排布里能算的部分。不引用会在 Node 里加载不了的包，test/ 里直接测。

/** 面板最高占屏幕多少，上面留一条遮罩，点得到、也看得出是盖上来的 */
const TALLEST = 0.9;

export type SheetInsets = { top: number; left: number; right: number };

/** 面板最高多少，里面的内容左右还要让出多少。window 是整个窗口的大小 */
export function sheetSize({
  window,
  insets,
  widest,
}: {
  window: { width: number; height: number };
  insets: SheetInsets;
  widest: number;
}) {
  // 居中以后已经让开的不再多让，只有碰到左右安全区时才要，例如合上的 iPhone Duo
  const spare = Math.max(0, (window.width - widest) / 2);
  return {
    maxHeight: window.height * TALLEST,
    paddingLeft: Math.max(0, insets.left - spare),
    paddingRight: Math.max(0, insets.right - spare),
  };
}
