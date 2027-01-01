/*
 * 按压的判断：现在能不能点、点按区域要补多少、手指这样走算不算点击。
 *
 * 只有计算，不引用会在 Node 里加载不了的包，所以 test/ 里能直接测。
 */

/**
 * 点了以后事情做到哪一步。只有会把结果写在自己身上的控件用得到，例如主要按钮；别的一直是 idle
 *
 * - `idle`：平时，能点
 * - `loading`：正在做，不能点
 * - `done`：做完了。传了 onPress 才能点，没传就点了没有反应
 * - `failed`：没做成，能点，再点就是重试
 */
export type PressStatus = "idle" | "loading" | "done" | "failed";

/** 点按区域最小多大，两个系统一样 */
const MIN_TOUCH = 48;
/** 条目上横着走过这么多，就不再是点击 */
const SIDEWAYS = 10;

/** 现在点了没有反应：禁用、正在做，或者做完了又没有可做的。没做成时能点，再点就是重试 */
export function isInactive({
  disabled = false,
  status = "idle",
  pressable,
}: {
  /** 禁用。默认不禁用 */
  disabled?: boolean;
  /** 做到哪一步，默认 idle */
  status?: PressStatus;
  /** 传了 onPress */
  pressable: boolean;
}): boolean {
  return disabled || status === "loading" || (status === "done" && !pressable);
}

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

/** 手指从按下算起走了 x、y：是横着划过，不是点击，也不是竖着滚动 */
export function sweptSideways(x: number, y: number): boolean {
  return Math.abs(x) > SIDEWAYS && Math.abs(x) > Math.abs(y);
}
