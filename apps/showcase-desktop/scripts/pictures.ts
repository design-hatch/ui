// 在页面里执行的画图函数，给 compare.ts 用：拼成一张，逐像素比。都用 page.evaluate() 送进页面，
// 所以每个函数里用到的东西都要写在它自己里面，两个都要读图也各写一份。

/** 一张图：内容，和一个 CSS 像素画成几个点 */
export type Picture = { png: string; scale: number };
/** 在页面里执行：并排画在一张图上，两边按同样的大小。isScreen 是整屏，不裁空白 */
export async function drawTogether(design: Picture, ours: Picture, isScreen: boolean) {
  const read = async ({ png, scale }: Picture) => {
    const image = new Image();
    image.src = `data:image/png;base64,${png}`;
    await image.decode();
    const { width, height } = image;
    const context = new OffscreenCanvas(width, height).getContext("2d");
    if (!context) throw new Error("画不了图");
    context.drawImage(image, 0, 0);
    const { data } = context.getImageData(0, 0, width, height);
    const at = (x: number, y: number, channel: number) => data[(y * width + x) * 4 + channel] ?? 0;
    // 整屏的图四周是半透明的影子，只要不透明的那一块；组件的图去掉四周和底色一样的空白
    const wanted = isScreen
      ? (x: number, y: number) => at(x, y, 3) === 255
      : (x: number, y: number) =>
          [0, 1, 2].some((channel) => Math.abs(at(x, y, channel) - at(4, 4, channel)) > 3);
    let [left, top, right, bottom] = [width, height, 0, 0];
    // 组件的图最外面一圈和透明混在一起，颜色不准，不看
    const skip = isScreen ? 0 : 2;
    for (let y = skip; y < height - skip; y++)
      for (let x = skip; x < width - skip; x++) {
        if (!wanted(x, y)) continue;
        [left, right] = [Math.min(left, x), Math.max(right, x + 1)];
        [top, bottom] = [Math.min(top, y), Math.max(bottom, y + 1)];
      }
    const edge = isScreen ? 0 : 12 * scale;
    [left, top] = [Math.max(0, left - edge), Math.max(0, top - edge)];
    [right, bottom] = [Math.min(width, right + edge), Math.min(height, bottom + edge)];
    return { image, x: left, y: top, w: right - left, h: bottom - top, scale };
  };
  const sides = [await read(design), await read(ours)] as const;
  const [gap, title] = [24, 28];
  const width = sides.reduce((sum, { w, scale }) => sum + w / scale + gap, gap);
  const height = Math.max(...sides.map(({ h, scale }) => h / scale)) + title + gap;
  // 再大，看图的时候也会先缩小，字反而更糊
  const zoom = Math.min(1.5, 2560 / width, Math.sqrt(3_600_000 / (width * height)));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * zoom);
  canvas.height = Math.round(height * zoom);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("画不了图");
  context.fillStyle = "#8a8f98";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.scale(zoom, zoom);
  context.imageSmoothingQuality = "high";
  context.fillStyle = "#fff";
  context.font = "600 14px sans-serif";
  let left = gap;
  for (const [index, { image, x, y, w, h, scale }] of sides.entries()) {
    context.fillText(index === 0 ? "设计稿" : "现在", left, 19);
    context.drawImage(image, x, y, w, h, left, title, w / scale, h / scale);
    left += w / scale + gap;
  }
  return canvas.toDataURL().split(",")[1] ?? "";
}

/**
 * 在页面里执行：逐像素比两屏。字的边缘每个引擎画得都不完全一样，所以分两种算：
 * 周围一圈都是同一个颜色的地方，颜色差一点就算不同；有边缘的地方，旁边一个像素内有接近的就算一样
 */
export async function drawDifference(design: string, ours: string) {
  const read = async (png: string) => {
    const image = new Image();
    image.src = `data:image/png;base64,${png}`;
    await image.decode();
    const context = new OffscreenCanvas(image.width, image.height).getContext("2d");
    if (!context) throw new Error("画不了图");
    context.drawImage(image, 0, 0);
    return context.getImageData(0, 0, image.width, image.height);
  };
  const [whole, mine] = [await read(design), await read(ours)];
  const { width, height } = mine;
  // 设计稿四周是半透明的影子，不透明的那一块才是窗口
  const solid = (x: number, y: number) => whole.data[(y * whole.width + x) * 4 + 3] === 255;
  // 从正中往四边找，上下左右留的不一样宽
  const [middleX, middleY] = [whole.width >> 1, whole.height >> 1];
  let [offsetX, offsetY, endX, endY] = [middleX, middleY, middleX, middleY];
  while (offsetX > 0 && solid(offsetX - 1, middleY)) offsetX--;
  while (offsetY > 0 && solid(middleX, offsetY - 1)) offsetY--;
  while (endX < whole.width && solid(endX, middleY)) endX++;
  while (endY < whole.height && solid(middleX, endY)) endY++;
  const [boardWidth, boardHeight] = [endX - offsetX, endY - offsetY];
  if (boardWidth !== width || boardHeight !== height)
    return { problem: `大小不一样，设计稿 ${boardWidth}×${boardHeight}，现在 ${width}×${height}` };

  const a = (x: number, y: number) => ((y + offsetY) * whole.width + x + offsetX) * 4;
  const b = (x: number, y: number) => (y * width + x) * 4;
  /** 圆角外面是透明的，不算；窗口最外面那圈描边由系统画，页面里没有，也不算 */
  const counted = (x: number, y: number) => {
    if (x < 3 || y < 3 || x >= width - 3 || y >= height - 3) return false;
    for (const [dx, dy] of [
      [-3, -3],
      [3, -3],
      [-3, 3],
      [3, 3],
    ] as const)
      if (!solid(x + dx + offsetX, y + dy + offsetY)) return false;
    return true;
  };
  /** 三个颜色里差得最多的那个差多少 */
  const apart = (one: Uint8ClampedArray, i: number, two: Uint8ClampedArray, j: number) =>
    Math.max(
      Math.abs((one[i] ?? 0) - (two[j] ?? 0)),
      Math.abs((one[i + 1] ?? 0) - (two[j + 1] ?? 0)),
      Math.abs((one[i + 2] ?? 0) - (two[j + 2] ?? 0)),
    );
  /** 离 (x, y) 一个像素内，合不合条件的都看一遍 */
  const around = (x: number, y: number, test: (x: number, y: number) => boolean) => {
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        const [nx, ny] = [x + dx, y + dy];
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
        if (test(nx, ny)) return true;
      }
    return false;
  };
  const isDifferent = (x: number, y: number) => {
    const [i, j] = [a(x, y), b(x, y)];
    if (apart(whole.data, i, mine.data, j) <= 2) return false;
    const edge =
      around(x, y, (nx, ny) => apart(whole.data, i, whole.data, a(nx, ny)) > 2) ||
      around(x, y, (nx, ny) => apart(mine.data, j, mine.data, b(nx, ny)) > 2);
    if (!edge) return true;
    return !(
      around(x, y, (nx, ny) => apart(whole.data, i, mine.data, b(nx, ny)) <= 48) &&
      around(x, y, (nx, ny) => apart(mine.data, j, whole.data, a(nx, ny)) <= 48)
    );
  };

  /** 按 32 点一格数，挨着的格子并成一块，看主要差在哪 */
  const cell = 32;
  const columns = Math.ceil(width / cell);
  const counts = new Uint32Array(columns * Math.ceil(height / cell));
  let [total, different] = [0, 0];
  const picture = new ImageData(width, height);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const [i, j] = [a(x, y), b(x, y)];
      const { data } = mine;
      // 没变的画成浅灰的底，看得出在哪就行
      const gray = 170 + ((data[j] ?? 0) + (data[j + 1] ?? 0) + (data[j + 2] ?? 0)) / 9;
      let color = [gray, gray, gray];
      if (counted(x, y)) {
        total++;
        if (isDifferent(x, y)) {
          different++;
          color = [225, 0, 90];
          const at = Math.floor(y / cell) * columns + Math.floor(x / cell);
          counts[at] = (counts[at] ?? 0) + 1;
        }
      }
      picture.data.set([...color, 255], j);
    }

  type Region = { count: number; left: number; top: number; right: number; bottom: number };
  const regions: Region[] = [];
  const seen = new Set<number>();
  for (const [start, count] of counts.entries()) {
    if (count < 12 || seen.has(start)) continue;
    const region = { count: 0, left: columns, top: Infinity, right: 0, bottom: 0 };
    const queue = [start];
    seen.add(start);
    for (const at of queue) {
      const [column, row] = [at % columns, Math.floor(at / columns)];
      region.count += counts[at] ?? 0;
      region.left = Math.min(region.left, column);
      region.top = Math.min(region.top, row);
      region.right = Math.max(region.right, column + 1);
      region.bottom = Math.max(region.bottom, row + 1);
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const) {
        const next = (row + dy) * columns + column + dx;
        if (column + dx < 0 || column + dx >= columns || (counts[next] ?? 0) < 12) continue;
        if (seen.has(next)) continue;
        seen.add(next);
        queue.push(next);
      }
    }
    regions.push(region);
  }
  regions.sort((one, two) => two.count - one.count);

  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [width, height];
  const context = canvas.getContext("2d");
  if (!context) throw new Error("画不了图");
  context.putImageData(picture, 0, 0);
  context.lineWidth = 3;
  context.strokeStyle = context.fillStyle = "#0a5bd3";
  context.font = "600 24px sans-serif";
  const worst = regions.slice(0, 6).map(({ count, left, top, right, bottom }, index) => {
    const [x, y] = [left * cell, top * cell];
    const [w, h] = [Math.min(right * cell, width) - x, Math.min(bottom * cell, height) - y];
    context.strokeRect(x, y, w, h);
    context.fillText(String(index + 1), x + 6, y + 26);
    return { x: x / 2, y: y / 2, width: w / 2, height: h / 2, share: count / total };
  });
  return { png: canvas.toDataURL().split(",")[1] ?? "", share: different / total, worst };
}
