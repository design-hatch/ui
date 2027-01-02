/*
 * 点按区域要往外补多少。
 *
 * 只有计算，不引用会在 Node 里加载不了的包，所以 test/ 里能直接测。
 */

/** 点按区域最小多大，两个系统一样 */
const MIN_TOUCH = 48;

/**
 * 四边的点按区域各往外补多少，补到 48，够大时不补。height 是量到的高度，还没量到时按最矮的补，只会多不会少。
 * 系统按像素取整，量出来会差一点点，差不到 0.1 的不算
 */
export function touchSlop(height = 0): number | undefined {
  const lacking = MIN_TOUCH - height;
  return lacking >= 0.1 ? lacking / 2 : undefined;
}

/**
 * 把补多少写成四边，不直接给数字：iOS 上 React Native 按四边比较有没有变，
 * 从一个数字换成另一个会当作没变，系统还用旧的
 */
export function allSides(slop: number | undefined) {
  return slop === undefined ? slop : { top: slop, bottom: slop, left: slop, right: slop };
}

/** 只补上下，左右紧挨着别的控件时用 */
export function upAndDown(slop: number | undefined) {
  return slop === undefined ? slop : { top: slop, bottom: slop };
}
