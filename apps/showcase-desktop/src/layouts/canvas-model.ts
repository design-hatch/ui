// 画布上的图层和它们的计算，不碰界面

export type Point = { x: number; y: number };
export type Box = Point & { width: number; height: number };
export type Align = "start" | "center" | "end";

type Base = Box & {
  id: string;
  name: string;
  hidden?: boolean;
  /** 画布上点不到、拖不动，图层列表里还能选 */
  locked?: boolean;
};
/** 颜色是文档的内容，写成 #RRGGBB，不跟着应用的外观变 */
type Filled = { fill: string; /** 0 到 100 */ opacity: number };

export type FrameLayer = Base & Filled & { kind: "frame"; children: readonly Layer[] };
export type ShapeLayer = Base & Filled & { kind: "rect" | "ellipse"; radius?: number };
export type TextLayer = Base &
  Filled & {
    kind: "text";
    text: string;
    fontSize: number;
    weight: number;
    align: Align;
    /** 拉过宽度的在里面换行，没拉过的跟着字变宽 */
    wrap?: boolean;
  };
export type ImageLayer = Base & { kind: "image"; src: string; radius?: number };
export type Layer = FrameLayer | ShapeLayer | TextLayer | ImageLayer;
/** 排在前面的盖在上面，和图层列表的上下一样 */
export type Layers = readonly Layer[];

export const KIND_NAMES: Record<Layer["kind"], string> = {
  frame: "画框",
  rect: "矩形",
  ellipse: "圆形",
  text: "文字",
  image: "图片",
};

/** 每一层和它在画布上的位置。位置写的是离画框左上角多远，这里加上了画框的 */
export type Placed = { layer: Layer; parent: FrameLayer | undefined; box: Box };

export function placeAll(
  layers: Layers,
  parent?: FrameLayer,
  from: Point = { x: 0, y: 0 },
): Placed[] {
  return layers.flatMap((layer) => {
    const { width, height } = layer;
    const at = { x: from.x + layer.x, y: from.y + layer.y };
    const own: Placed = { layer, parent, box: { ...at, width, height } };
    return layer.kind === "frame" ? [own, ...placeAll(layer.children, layer, at)] : [own];
  });
}

export const findLayer = (layers: Layers, id: string): Placed | undefined =>
  placeAll(layers).find(({ layer }) => layer.id === id);

/** 画框和里面的几层都选中时，只留画框：挪画框，里面的本来就跟着走 */
export function outermost(layers: Layers, ids: ReadonlySet<string>): Layer[] {
  return layers.flatMap((layer) => {
    if (ids.has(layer.id)) return [layer];
    return layer.kind === "frame" ? outermost(layer.children, ids) : [];
  });
}

/** 换掉几层。没有变的那几层还是原来的对象，不会重画 */
export function changeLayers(
  layers: Layers,
  ids: ReadonlySet<string>,
  change: (layer: Layer) => Layer,
): Layers {
  let changed = false;
  const next = layers.map((layer) => {
    const own = ids.has(layer.id) ? change(layer) : layer;
    const children = own.kind === "frame" ? changeLayers(own.children, ids, change) : undefined;
    const result =
      own.kind === "frame" && children && children !== own.children ? { ...own, children } : own;
    changed ||= result !== layer;
    return result;
  });
  return changed ? next : layers;
}

export const removeLayers = (layers: Layers, ids: ReadonlySet<string>): Layers =>
  layers
    .filter(({ id }) => !ids.has(id))
    .map((layer) =>
      layer.kind === "frame" ? { ...layer, children: removeLayers(layer.children, ids) } : layer,
    );

/** 放到最上面。frame 是放进哪个画框，不写或者它已经没了就直接放在画布上 */
export function addLayers(layers: Layers, added: Layers, frame?: string): Layers {
  const inside = frame !== undefined && findLayer(layers, frame)?.layer.kind === "frame";
  if (!inside) return [...added, ...layers];
  return changeLayers(layers, new Set([frame]), (layer) =>
    layer.kind === "frame" ? { ...layer, children: [...added, ...layer.children] } : layer,
  );
}

/** 在各自的画框里挪到最前面或最后面，几个一起挪时先后不变。本来就在那里的，还是原来的那一份 */
export function arrange(layers: Layers, ids: ReadonlySet<string>, to: "front" | "back"): Layers {
  const moved = layers.filter(({ id }) => ids.has(id));
  const rest = layers
    .filter(({ id }) => !ids.has(id))
    .map((layer) => {
      if (layer.kind !== "frame") return layer;
      const children = arrange(layer.children, ids, to);
      return children === layer.children ? layer : { ...layer, children };
    });
  const next = to === "front" ? [...moved, ...rest] : [...rest, ...moved];
  return next.every((layer, index) => layer === layers[index]) ? layers : next;
}

let made = 0;
const newId = () => `layer-${Date.now().toString(36)}-${++made}`;

/** 没有重复的名称：矩形、矩形 2、矩形 3 */
export function freeName(layers: Layers, name: string): string {
  const taken = new Set(placeAll(layers).map(({ layer }) => layer.name));
  if (!taken.has(name)) return name;
  let count = 2;
  while (taken.has(`${name} ${count}`)) count++;
  return `${name} ${count}`;
}

/** 新的一份，里面的也都换了 id */
export const copyLayer = (layer: Layer, offset = 0): Layer => {
  const own = { ...layer, id: newId(), x: layer.x + offset, y: layer.y + offset };
  return own.kind === "frame"
    ? { ...own, children: own.children.map((child) => copyLayer(child)) }
    : own;
};

/** 新画的颜色。文字用正文的深色，别的用浅灰，画框是白的 */
const NEW_FILL = { text: "#1B2833", frame: "#FFFFFF", rect: "#C7D5E0", ellipse: "#C7D5E0" };
export type Drawn = keyof typeof NEW_FILL;

export function createLayer(kind: Drawn, name: string, box: Box): Layer {
  const base = { ...box, id: newId(), name, fill: NEW_FILL[kind], opacity: 100 };
  if (kind === "frame") return { ...base, kind, children: [] };
  if (kind === "text")
    return { ...base, kind, text: "", fontSize: 16, weight: 400, align: "start" };
  return { ...base, kind };
}

/** 从一点拖到另一点画出来的方框，往哪边拖都行。square 是按着 Shift，画正方形 */
export function boxBetween(from: Point, to: Point, square = false): Box {
  let width = Math.abs(to.x - from.x);
  let height = Math.abs(to.y - from.y);
  if (square) width = height = Math.max(width, height);
  return {
    x: Math.round(to.x < from.x ? from.x - width : from.x),
    y: Math.round(to.y < from.y ? from.y - height : from.y),
    width: Math.max(1, Math.round(width)),
    height: Math.max(1, Math.round(height)),
  };
}

/** 拖的是哪个角 */
export type Corner = { left: boolean; top: boolean };

/** 拖一个角改大小，对面的角不动。拖过头停在 1，不翻过去；ratio 是按着 Shift，长宽比不变 */
export function resizeBox(box: Box, corner: Corner, by: Point, ratio = false): Box {
  let width = Math.max(1, box.width + (corner.left ? -by.x : by.x));
  let height = Math.max(1, box.height + (corner.top ? -by.y : by.y));
  if (ratio) {
    const scale = Math.max(width / box.width, height / box.height);
    width = Math.max(1, box.width * scale);
    height = Math.max(1, box.height * scale);
  }
  width = Math.round(width);
  height = Math.round(height);
  return {
    x: corner.left ? box.x + box.width - width : box.x,
    y: corner.top ? box.y + box.height - height : box.y,
    width,
    height,
  };
}

const holds = (outer: Box, { x, y }: Point) =>
  x >= outer.x && y >= outer.y && x <= outer.x + outer.width && y <= outer.y + outer.height;
const touches = (a: Box, b: Box) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
const contains = (outer: Box, inner: Box) =>
  holds(outer, inner) && holds(outer, { x: inner.x + inner.width, y: inner.y + inner.height });

/** 这一点落在哪个画框里，新画的放进它 */
export const frameAt = (layers: Layers, at: Point): Placed | undefined =>
  placeAll(layers).find(
    ({ layer, parent, box }) =>
      layer.kind === "frame" && !parent && !layer.hidden && !layer.locked && holds(box, at),
  );

/** 框住了哪几层。画框要整个框住才算，算了它就不再算里面的；画框锁住了，里面的也不算 */
export function layersIn(layers: Layers, area: Box, from: Point = { x: 0, y: 0 }): string[] {
  return layers.flatMap((layer) => {
    if (layer.hidden || layer.locked) return [];
    const box = { ...layer, x: from.x + layer.x, y: from.y + layer.y };
    if (layer.kind !== "frame") return touches(area, box) ? [layer.id] : [];
    if (contains(area, box)) return [layer.id];
    return touches(area, box) ? layersIn(layer.children, area, box) : [];
  });
}

/** 几个对象的同一项。都一样时是那个值，不一样是 null */
export function shared<Item, Value>(
  items: readonly Item[],
  read: (item: Item) => Value,
): Value | null {
  const [first, ...rest] = items.map(read);
  return first !== undefined && rest.every((value) => value === first) ? first : null;
}
