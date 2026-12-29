export type Place = { x: number; y: number };
export type Box = { width: number; height: number };
/** 屏幕上能放窗口的地方，不算菜单栏和任务栏 */
export type Area = { left: number; top: number; right: number; bottom: number };

/** 离边这么近就吸过去 */
const NEAR = 24;
/** 吸过去以后离边多远 */
const GAP = 8;

const between = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(Math.max(min, max), value));

/** 不拖出屏幕 */
export const keepIn = ({ x, y }: Place, { width, height }: Box, area: Area): Place => ({
  x: between(x, area.left, area.right - width),
  y: between(y, area.top, area.bottom - height),
});

const toEdge = (value: number, min: number, max: number) => {
  if (value - min < NEAR) return min + GAP;
  if (max - value < NEAR) return max - GAP;
  return value;
};

/** 松手时靠近哪条边就吸到哪条边 */
export function snap(place: Place, box: Box, area: Area): Place {
  const { x, y } = keepIn(place, box, area);
  return {
    x: toEdge(x, area.left, area.right - box.width),
    y: toEdge(y, area.top, area.bottom - box.height),
  };
}
