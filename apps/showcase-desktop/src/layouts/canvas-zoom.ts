import type { Box, Point } from "./canvas-model.ts";

/** 画布的原点在画面的哪里，放大了多少倍 */
export type View = Point & { zoom: number };
export type Size = { width: number; height: number };

export const MIN_ZOOM = 0.1;
export const MAX_ZOOM = 4;
const STEPS = [0.1, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4];

const whole = ({ x, y, zoom }: View): View => ({ x: Math.round(x), y: Math.round(y), zoom });

/** 以画面上的一点为准放大、缩小，那一点底下的东西不动 */
export function zoomAt(view: View, at: Point, wanted: number): View {
  const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, wanted));
  const scale = zoom / view.zoom;
  return whole({
    x: at.x - (at.x - view.x) * scale,
    y: at.y - (at.y - view.y) * scale,
    zoom,
  });
}

/** 点一次“放大”“缩小”到哪一档 */
export const nextZoom = (zoom: number, to: "in" | "out"): number =>
  to === "in"
    ? (STEPS.find((step) => step > zoom + 0.001) ?? MAX_ZOOM)
    : (STEPS.findLast((step) => step < zoom - 0.001) ?? MIN_ZOOM);

/** 下面的工具条和它上面的名称占的地方 */
const TOOLS = 44;
const AROUND = { x: 48, y: 104 };

/** 放在正中，太大时缩小到放得下，不会放大 */
export function fitView(box: Box, size: Size): View {
  const zoom = Math.max(
    MIN_ZOOM,
    Math.min(1, (size.width - AROUND.x) / box.width, (size.height - AROUND.y) / box.height),
  );
  return whole({
    x: (size.width - box.width * zoom) / 2 - box.x * zoom,
    y: (size.height - TOOLS - box.height * zoom) / 2 - box.y * zoom,
    zoom,
  });
}

export const toScreen = (box: Box, { x, y, zoom }: View): Box => ({
  x: x + box.x * zoom,
  y: y + box.y * zoom,
  width: box.width * zoom,
  height: box.height * zoom,
});
export const toCanvas = (at: Point, { x, y, zoom }: View): Point => ({
  x: (at.x - x) / zoom,
  y: (at.y - y) / zoom,
});

/** 整个都在画面外面，要挪过来才看得到 */
export function isOutside(box: Box, view: View, size: Size): boolean {
  const { x, y, width, height } = toScreen(box, view);
  return x + width <= 0 || y + height <= 0 || x >= size.width || y >= size.height;
}
