const SIZE = 25;
/** 三个角上的定位方块，连同外面空的一圈占 8 格 */
const inCorner = (x: number, y: number) =>
  (x < 8 && y < 8) || (x >= SIZE - 8 && y < 8) || (x < 8 && y >= SIZE - 8);

/** 每次都一样的伪随机数，服务端和浏览器画出来才相同 */
let seed = 7;
const next = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const dots = Array.from({ length: SIZE * SIZE }, (_, index) => {
  const x = index % SIZE;
  const y = Math.floor(index / SIZE);
  return next() < 0.5 && !inCorner(x, y) ? `M${x} ${y}h1v1h-1z` : "";
});
const corners = [
  [0, 0],
  [SIZE - 7, 0],
  [0, SIZE - 7],
].map(([x, y]) => `M${x} ${y}h7v7h-7zm1 1v5h5v-5zm1 1h3v3h-3z`);

/** 二维码的占位图形，扫不出内容。项目换成自己生成的图片 */
export const QrPlaceholder = () => (
  <svg viewBox={`0 0 ${SIZE} ${SIZE}`} shapeRendering="crispEdges" aria-hidden>
    <path d={[...corners, ...dots].join("")} fill="currentColor" />
  </svg>
);
