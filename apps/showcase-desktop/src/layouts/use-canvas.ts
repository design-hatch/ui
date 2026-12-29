import { useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  type History,
  record,
  redo as redoOnce,
  settle,
  startHistory,
  undo as undoOnce,
} from "./canvas-history";
import {
  addLayers,
  arrange,
  type Box,
  changeLayers,
  copyLayer,
  createLayer,
  type Drawn,
  findLayer,
  freeName,
  KIND_NAMES,
  type Layer,
  type Layers,
  outermost,
  placeAll,
  type Point,
  removeLayers,
} from "./canvas-model";
import { fitView, isOutside, nextZoom, type Size, type View, zoomAt } from "./canvas-zoom";
import { useKept } from "./use-kept";

export type Tool = "select" | "hand" | Drawn;

/** before 是新写的一段字还没有时的样子，一个字没写就退回去 */
export type Editing = { id: string; before?: History<Layers> };

const PASTE_OFFSET = 10;
const NOBODY: ReadonlySet<string> = new Set();

const writing = (id: string) => `text:${id}`;

/**
 * 画布上的全部状态：图层、选中的、工具、看哪里。图层列表、画布和属性面板用的是同一份，
 * 改了哪边都一起变
 */
export function useCanvas({ initial, selected: first }: { initial: Layers; selected: string[] }) {
  const [history, setHistory] = useKept<History<Layers>>("history", () => startHistory(initial));
  const layers = history.now;
  const latest = useRef(history);
  useLayoutEffect(() => {
    latest.current = history;
  }, [history]);
  const placed = useMemo(() => placeAll(layers), [layers]);

  const [picked, setPicked] = useKept<ReadonlySet<string>>("selected", new Set(first));
  // 撤销以后没有了的，不算选中
  const chosen = useMemo(
    () => placed.filter(({ layer }) => picked.has(layer.id)),
    [placed, picked],
  );
  const selected = useMemo(
    () => (chosen.length ? new Set(chosen.map(({ layer }) => layer.id)) : NOBODY),
    [chosen],
  );
  const [expanded, setExpanded] = useKept<ReadonlySet<string>>("expanded", () => {
    const parents = first.flatMap((id) => findLayer(initial, id)?.parent?.id ?? []);
    return new Set(parents);
  });

  const [tool, setTool] = useState<Tool>("select");
  /** 正在改字的那一层 */
  const [editing, setEditing] = useState<Editing | null>(null);

  const [size, setSize] = useState<Size>({ width: 560, height: 612 });
  /** 没有挪过、缩放过时是 null：一直把打开时的第一个画框放在正中，窗口变大变小也跟着 */
  const [moved, setMoved] = useKept<View | null>("view", null);
  // 记住打开时的位置：之后挪它、换先后，画面不跟着跑
  const [home] = useKept("home", () => layers.find(({ kind }) => kind === "frame"));
  const view = useMemo(
    () => moved ?? (home ? fitView(home, size) : { x: 0, y: 0, zoom: 1 }),
    [moved, home, size],
  );

  const clip = useRef<{ layers: Layers; frame: string | undefined; times: number }>(undefined);
  const [hasClip, setHasClip] = useState(false);

  /** 选中，把它们外面的画框也展开，列表里才看得到 */
  const select = (ids: Iterable<string>, all = layers) => {
    const next = new Set(ids);
    setPicked(next);
    const parents = [...next].flatMap((id) => findLayer(all, id)?.parent?.id ?? []);
    if (parents.length) setExpanded((now) => new Set([...now, ...parents]));
  };
  const update = (change: (layers: Layers) => Layers, tag?: string) =>
    setHistory((now) => record(now, change(now.now), tag));
  /** 改几层。锁住的照样能在属性面板里改，画布上拖的由外面先去掉 */
  const change = (ids: ReadonlySet<string>, patch: (layer: Layer) => Layer, tag?: string) =>
    update((all) => changeLayers(all, ids, patch), tag && `${tag}:${[...ids].join()}`);

  /** 选中的里没锁住的。画框和里面的都选中时只算画框 */
  const free = () => outermost(layers, selected).filter(({ locked }) => !locked);

  /** 放进去、选中，返回新的 id */
  const add = (added: Layers, frame?: string, tag?: string) => {
    const next = addLayers(layers, added, frame);
    setHistory((now) => record(now, next, tag));
    select(
      added.map(({ id }) => id),
      next,
    );
  };
  const center: Point = { x: size.width / 2, y: size.height / 2 };
  /** 整个在画面外面的挪到正中 */
  const reveal = (box: Box) => {
    if (!isOutside(box, view, size)) return;
    setMoved({
      x: Math.round(center.x - (box.x + box.width / 2) * view.zoom),
      y: Math.round(center.y - (box.y + box.height / 2) * view.zoom),
      zoom: view.zoom,
    });
  };

  const remove = () => {
    const ids = new Set(free().map(({ id }) => id));
    if (ids.size) update((all) => removeLayers(all, ids));
  };
  const copy = () => {
    const list = outermost(layers, selected);
    if (!list.length) return;
    const [one] = list;
    clip.current = {
      layers: list,
      frame: one && findLayer(layers, one.id)?.parent?.id,
      times: 0,
    };
    setHasClip(true);
  };

  return {
    layers,
    placed,
    selected,
    chosen,
    select,
    expanded,
    setExpanded,
    tool,
    setTool,
    editing,
    setEditing,

    /** 最新的那一份。写到一半的框刚写完时，这次画的还是旧的 */
    latest,
    /** 拖着的时候用：每一下都从按下时的那一份算，松手只算一步，按 Esc 放回原来的 */
    setHistory,
    change,
    /** 这个框写完了，再写另算一步 */
    settle: () => setHistory(settle),
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    undo: () => setHistory(undoOnce),
    redo: () => setHistory(redoOnce),

    /** 在画布上画出来一个，box 是画布上的位置。frame 是画在哪个画框里 */
    draw: (kind: Drawn, box: Box, frame?: string) => {
      const from = frame === undefined ? undefined : findLayer(layers, frame)?.box;
      const place = { ...box, x: box.x - (from?.x ?? 0), y: box.y - (from?.y ?? 0) };
      const layer = createLayer(kind, freeName(layers, KIND_NAMES[kind]), place);
      add([layer], from && frame, writing(layer.id));
      setTool("select");
      return layer.id;
    },
    /** 改字。从开始写到写完算一步，新写的一段连画出来那一下也算在里面 */
    write: (id: string, text: string, place: Pick<Box, "x" | "width" | "height">) =>
      update(
        (all) =>
          changeLayers(all, new Set([id]), (layer) =>
            layer.kind === "text" ? { ...layer, ...place, text } : layer,
          ),
        writing(id),
      ),
    /** 写完了。空的不留：刚画出来的当作没画过，原来有字的删掉 */
    finishWriting: ({ id, before }: Editing) =>
      setHistory((now) => {
        const layer = findLayer(now.now, id)?.layer;
        if (layer?.kind !== "text" || layer.text.trim()) return settle(now);
        if (before && now.tag === writing(id)) return before;
        return settle(record(now, removeLayers(now.now, new Set([id])), writing(id)));
      }),
    /** 在最右边那个的旁边加一个画框 */
    addFrame: () => {
      const right = Math.max(0, ...layers.map(({ x, width }) => x + width + 60));
      const box = { x: right, y: 0, width: 300, height: 440 };
      add([createLayer("frame", freeName(layers, KIND_NAMES.frame), box)]);
      reveal(box);
    },
    free,
    remove,
    copy,
    cut: () => {
      copy();
      remove();
    },
    paste: () => {
      const { current } = clip;
      if (!current) return;
      current.times++;
      add(
        current.layers.map((layer) => ({
          ...copyLayer(layer, PASTE_OFFSET * current.times),
          name: freeName(layers, layer.name),
        })),
        current.frame,
      );
    },
    hasClip,
    duplicate: () => {
      const list = outermost(layers, selected);
      const [one] = list;
      if (!one) return;
      const copies = list.map((layer) => ({
        ...copyLayer(layer, PASTE_OFFSET),
        name: freeName(layers, layer.name),
      }));
      add(copies, findLayer(layers, one.id)?.parent?.id);
    },
    /** 和选中的在同一个画框里的全部，没选中时是最外面的全部 */
    selectAll: () => {
      const parent = chosen[0]?.parent?.id;
      const beside = placed.filter(
        ({ layer, parent: own }) => own?.id === parent && !layer.hidden && !layer.locked,
      );
      select(beside.map(({ layer }) => layer.id));
    },
    arrange: (to: "front" | "back") => update((all) => arrange(all, selected, to)),
    /** 挪一点，按住方向键不放算一步 */
    nudge: ({ x, y }: Point) =>
      change(
        new Set(free().map(({ id }) => id)),
        (layer) => ({ ...layer, x: layer.x + x, y: layer.y + y }),
        "nudge",
      ),

    view,
    setView: setMoved,
    size,
    setSize,
    reveal,
    zoomBy: (to: "in" | "out") => setMoved(zoomAt(view, center, nextZoom(view.zoom, to))),
    zoomTo: (zoom: number) => setMoved(zoomAt(view, center, zoom)),
  };
}

export type Canvas = ReturnType<typeof useCanvas>;
