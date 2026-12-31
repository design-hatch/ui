// 长按菜单放在哪。test/ 里直接测。

export type Box = { x: number; y: number; width: number; height: number };

/** 屏幕的大小和上下安全区 */
export type MenuScreen = { width: number; height: number; top: number; bottom: number };

export type MenuAlign = "left" | "right";

export type MenuSize = {
  width: number;
  height: number;
  /** 菜单和条目之间空多少 */
  gap: number;
  /** 离屏幕左右边缘至少多远 */
  margin: number;
};

/** 优先放在条目下方，放不下改到上方；上下都放不下就贴着安全区的底边，盖住一部分条目 */
export function placeMenu(
  target: Box,
  { width, height, gap, margin }: MenuSize,
  screen: MenuScreen,
  align?: MenuAlign,
): { top: number; left: number } {
  const below = target.y + target.height + gap;
  const above = target.y - gap - height;
  const lowest = screen.height - screen.bottom - height;
  const top = below <= lowest ? below : above >= screen.top ? above : Math.max(screen.top, lowest);
  // 没指定时看条目的中间在屏幕哪一半，靠右的和它的右边对齐
  const right = align ? align === "right" : target.x + target.width / 2 > screen.width / 2 + 1;
  const left = right ? target.x + target.width - width : target.x;
  return { top, left: Math.min(screen.width - margin - width, Math.max(margin, left)) };
}
