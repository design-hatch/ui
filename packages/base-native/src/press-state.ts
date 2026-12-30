// 按压里能算的部分。不引用会在 Node 里加载不了的包，test/ 里直接测。

/**
 * 点了以后事情做到哪一步：idle 是平时，loading 是正在做，done 是做完了，failed 是没做成。
 * 只有会把结果写在自己身上的控件用得到，例如主要按钮；别的一直是 idle
 */
export type PressStatus = "idle" | "loading" | "done" | "failed";

/** 点按区域最小多大，两个系统一样 */
const MIN_TOUCH = 48;

/** 现在点了没有反应：禁用、正在做，或者做完了又没有可做的。没做成时能点，再点就是重试 */
export function isInactive({
  disabled = false,
  status = "idle",
  pressable,
}: {
  disabled?: boolean;
  status?: PressStatus;
  /** 传了 onPress */
  pressable: boolean;
}): boolean {
  return disabled || status === "loading" || (status === "done" && !pressable);
}

/** 四边的点按区域各往外补多少，补到 48。够大或者没说多高时不补 */
export function touchSlop(height?: number): number | undefined {
  return height !== undefined && height < MIN_TOUCH ? (MIN_TOUCH - height) / 2 : undefined;
}
