/*
 * 长按弹出的菜单摆在条目的哪里。
 *
 * 只有计算，test/ 里直接测。位置都按整个屏幕算。
 */

export type Box = {
  /** 左边离屏幕左边多远 */
  x: number;
  /** 上边离屏幕上边多远 */
  y: number;
  /** 宽 */
  width: number;
  /** 高 */
  height: number;
};

/** 屏幕的大小和上下安全区 */
export type MenuScreen = {
  /** 屏幕的宽 */
  width: number;
  /** 屏幕的高 */
  height: number;
  /** 上边的安全区 */
  top: number;
  /** 下边的安全区 */
  bottom: number;
};

/**
 * 长按菜单和条目的哪一边对齐
 *
 * - `left`：左边对齐，菜单往右展开
 * - `right`：右边对齐，菜单往左展开
 */
export type MenuAlign = "left" | "right";

export type MenuSize = {
  /** 菜单的宽 */
  width: number;
  /** 菜单的高 */
  height: number;
  /** 菜单和条目之间空多少 */
  gap: number;
  /** 离屏幕左右边缘至少多远 */
  margin: number;
};

export type PlaceMenuResult = {
  /** 菜单的上边离屏幕上边多远 */
  top: number;
  /** 菜单的左边离屏幕左边多远 */
  left: number;
};

/** 优先放在条目下方，放不下改到上方；上下都放不下就贴着安全区的底边，盖住一部分条目 */
export function placeMenu(
  target: Box,
  { width, height, gap, margin }: MenuSize,
  screen: MenuScreen,
  align?: MenuAlign,
): PlaceMenuResult {
  const below = target.y + target.height + gap;
  const above = target.y - gap - height;
  const lowest = screen.height - screen.bottom - height;
  const top = below <= lowest ? below : above >= screen.top ? above : Math.max(screen.top, lowest);
  // 没指定时看条目的中间在屏幕哪一半，靠右的和它的右边对齐
  const right = align ? align === "right" : target.x + target.width / 2 > screen.width / 2 + 1;
  const left = right ? target.x + target.width - width : target.x;
  return { top, left: Math.min(screen.width - margin - width, Math.max(margin, left)) };
}
