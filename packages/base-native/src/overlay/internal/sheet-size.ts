/*
 * 底部面板最高多少、左右让出多少。
 *
 * 只有计算，不引用会在 Node 里加载不了的包，所以 test/ 里能直接测。安全区和窗口大小由外面读好传进来。
 */

/** 面板最高占屏幕多少，上面留一条遮罩，点得到、也看得出是盖上来的 */
const TALLEST = 0.9;

export type SheetInsets = {
  /** 屏幕上边的安全区 */
  top: number;
  /** 屏幕左边的安全区 */
  left: number;
  /** 屏幕右边的安全区 */
  right: number;
};

export type SheetSizeParams = {
  /** 整个窗口的大小 */
  window: {
    /** 窗口的宽 */
    width: number;
    /** 窗口的高 */
    height: number;
  };
  /** 屏幕的安全区 */
  insets: SheetInsets;
  /** 面板最宽多少，由这一套的设计定 */
  widest: number;
};

/** 面板最高多少，里面的内容左右还要让出多少。window 是整个窗口的大小 */
export function sheetSize({ window, insets, widest }: SheetSizeParams) {
  // 居中以后已经让开的不再多让，只有碰到左右安全区时才要，例如合上的 iPhone Duo
  const spare = Math.max(0, (window.width - widest) / 2);
  return {
    maxHeight: window.height * TALLEST,
    paddingLeft: Math.max(0, insets.left - spare),
    paddingRight: Math.max(0, insets.right - spare),
  };
}
