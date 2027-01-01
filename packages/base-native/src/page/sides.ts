/*
 * 宽屏和有左右安全区的屏幕上，内容的左右各让出多少。
 *
 * 只有计算，不引用会在 Node 里加载不了的包，所以 test/ 里能直接测。从多宽起算宽屏、内容最宽多少，由每套组件库定。
 */

export type SidesOptions = {
  /** 所在的那一块有多宽。左右并排时是这一栏的宽，不是整个窗口 */
  width: number;
  /** 这一块左右两边的安全区，由组件库读好传进来 */
  insets: {
    /** 左边的安全区 */
    left: number;
    /** 右边的安全区 */
    right: number;
  };
  /** 从多宽起不再铺满，由这一套的设计定 */
  wide: number;
  /** 不铺满以后内容最宽多少，包括 gap */
  widest: number;
  /** 内容自己的边距 */
  gap?: number;
};

export type ContentSidesResult = {
  /** 左边让出多少 */
  paddingLeft: number;
  /** 右边让出多少 */
  paddingRight: number;
};

/** 内容左右各让出多少：宽屏上居中，系统占着左右两边时也让开，两个里取大的，再加上 gap */
export function contentSides({
  width,
  insets,
  wide,
  widest,
  gap = 0,
}: SidesOptions): ContentSidesResult {
  const spare = width < wide ? 0 : (width - widest) / 2;
  return {
    paddingLeft: Math.max(insets.left, spare) + gap,
    paddingRight: Math.max(insets.right, spare) + gap,
  };
}
