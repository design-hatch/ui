import {
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { isComposing } from "@ui/base-web/composing";
import { cx, focusInner } from "@ui/desktop/lib";
import { usePlatform } from "@ui/desktop/platform";
import { usePointerDrag } from "@ui/desktop/use-pointer-drag";
import { CanvasLayers } from "./canvas-layer";
import {
  type Box,
  boxBetween,
  changeLayers,
  type Corner,
  type Drawn,
  frameAt,
  type Layers,
  layersIn,
  type Point,
  resizeBox,
} from "./canvas-model";
import { type History, record } from "./canvas-history";
import { CanvasTextEditor } from "./canvas-text-editor";
import { toCanvas, toScreen, type View } from "./canvas-zoom";
import type { Canvas } from "./use-canvas";
import { useCanvasWheel } from "./use-canvas-wheel";

/**
 * 按下去以后在拖什么。start 是按在画布上的哪一点，拖着时滚动、缩放了也对得上；
 * before 是按下时的样子，每一下都从它算
 */
type Drag = { start: Point } & (
  | { kind: "pan"; view: View }
  | { kind: "draw"; tool: Exclude<Drawn, "text"> }
  | { kind: "resize"; id: string; box: Box; corner: Corner; before: History<Layers> }
  | { kind: "move"; ids: ReadonlySet<string>; before: History<Layers> }
  | { kind: "marquee"; base: ReadonlySet<string> }
);

/** 点一下没有拖时画多大 */
const CLICKED: Record<Exclude<Drawn, "text">, { width: number; height: number }> = {
  frame: { width: 300, height: 440 },
  rect: { width: 100, height: 100 },
  ellipse: { width: 100, height: 100 },
};

const CORNERS: readonly Corner[] = [
  { left: true, top: true },
  { left: false, top: true },
  { left: true, top: false },
  { left: false, top: false },
];

const ARROWS: Record<string, Point> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
};

/** 按着空格：临时换成挪画布。焦点在按钮、输入框、图层列表上时，空格归它们 */
function useSpace(area: { current: HTMLElement | null }) {
  const [held, setHeld] = useState(false);
  useEffect(() => {
    const down = (event: globalThis.KeyboardEvent) => {
      if (event.key !== " " || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.target !== document.body && event.target !== area.current) return;
      event.preventDefault();
      setHeld(true);
    };
    const up = (event: globalThis.KeyboardEvent) => {
      if (event.key === " ") setHeld(false);
    };
    const lost = () => setHeld(false);
    addEventListener("keydown", down);
    addEventListener("keyup", up);
    addEventListener("blur", lost);
    return () => {
      removeEventListener("keydown", down);
      removeEventListener("keyup", up);
      removeEventListener("blur", lost);
    };
  }, [area]);
  return held;
}

/** 画布：点选、框选、拖动、改大小、画新的、改字。滚动挪画布，⌘ 或 Ctrl 加滚轮缩放 */
export function CanvasView({ canvas }: { canvas: Canvas }) {
  const { layers, placed, selected, chosen, view, tool, editing, setSize } = canvas;
  const area = useRef<HTMLDivElement>(null);
  const mac = usePlatform() === "mac";
  const space = useSpace(area);
  const hand = tool === "hand" || space;
  const [dragging, setDragging] = useState<Drag["kind"]>();
  /** 正在画的，或者正在框选的，画布上的位置 */
  const [sketch, setSketch] = useState<Box>();
  const shift = useRef(false);
  useCanvasWheel(area, view, canvas.setView);

  useLayoutEffect(() => {
    const element = area.current;
    if (!element) return;
    const measure = () => {
      const { clientWidth: width, clientHeight: height } = element;
      if (width && height) setSize({ width, height });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [setSize]);

  const pointOf = (at: Point): Point => {
    const { left, top } = area.current?.getBoundingClientRect() ?? { left: 0, top: 0 };
    return toCanvas({ x: at.x - left, y: at.y - top }, view);
  };

  /** 正在拖的和光标在哪里 */
  const active = useRef<{ drag: Drag; at: Point }>(undefined);
  const show = (drag: Drag, at: Point) => {
    active.current = { drag, at };
    setDragging(drag.kind);
    const { start } = drag;
    const now = pointOf(at);
    if (drag.kind === "pan") {
      const { x, y, zoom } = view;
      canvas.setView({
        x: Math.round(x + (now.x - start.x) * zoom),
        y: Math.round(y + (now.y - start.y) * zoom),
        zoom,
      });
    } else if (drag.kind === "draw") {
      setSketch(boxBetween(start, now, shift.current));
    } else if (drag.kind === "marquee") {
      const box = boxBetween(start, now);
      setSketch(box);
      canvas.select([...drag.base, ...layersIn(layers, box)]);
    } else {
      const { before } = drag;
      const moved = { x: Math.round(now.x - start.x), y: Math.round(now.y - start.y) };
      if (moved.x === 0 && moved.y === 0) return canvas.setHistory(before);
      const next =
        drag.kind === "move"
          ? changeLayers(before.now, drag.ids, (layer) => ({
              ...layer,
              x: layer.x + moved.x,
              y: layer.y + moved.y,
            }))
          : changeLayers(before.now, new Set([drag.id]), (layer) => ({
              ...layer,
              ...resizeBox(drag.box, drag.corner, moved, shift.current),
              ...(layer.kind === "text" && { wrap: true }),
            }));
      canvas.setHistory(record(before, next));
    }
  };
  // 光标没动，底下的滚了、缩放了：拖着的要留在光标下面
  useLayoutEffect(() => {
    if (active.current && active.current.drag.kind !== "pan")
      show(active.current.drag, active.current.at);
  }, [view]);
  const end = () => {
    active.current = undefined;
    setDragging(undefined);
    setSketch(undefined);
  };
  const handlers = {
    onMove: show,
    onDrop: (drag: Drag, at: Point, from: Point) => {
      show(drag, at);
      end();
      if (drag.kind !== "draw") return;
      const { start } = drag;
      const clicked = Math.hypot(at.x - from.x, at.y - from.y) < 4;
      const box = clicked
        ? { x: Math.round(start.x), y: Math.round(start.y), ...CLICKED[drag.tool] }
        : boxBetween(start, pointOf(at), shift.current);
      // 画框不放进别的画框里
      const inside = drag.tool === "frame" ? undefined : frameAt(layers, start)?.layer.id;
      canvas.draw(drag.tool, box, inside);
    },
    onCancel: (drag: Drag) => {
      end();
      if (drag.kind === "pan") canvas.setView(drag.view);
      else if (drag.kind === "marquee") canvas.select(drag.base);
      else if (drag.kind !== "draw") canvas.setHistory(drag.before);
    },
  };
  /** 拖几个像素才算，不然是点 */
  const drag = usePointerDrag<Drag>(handlers);
  /** 一按下就算：挪画布、画新的、拖控制点 */
  const instant = usePointerDrag<Drag>({ ...handlers, instant: true });

  const layerOf = (target: EventTarget) =>
    (target as Element).closest<HTMLElement>("[data-layer]")?.dataset["layer"];

  /** 按着它点是加选、减选。Mac 上按着 Control 点是右键 */
  const isMore = (event: MouseEvent) => event.shiftKey || (mac ? event.metaKey : event.ctrlKey);
  /** 上一下是鼠标按的还是键盘按的，右键菜单要分 */
  const pointed = useRef(false);

  const press = (event: PointerEvent) => {
    pointed.current = true;
    shift.current = event.shiftKey;
    const target = event.target as Element;
    if (target.closest("textarea")) return;
    // 改着的字、属性里写到一半的，先写完。选中的一换，那个框就没了
    const { activeElement } = document;
    if (activeElement !== area.current && activeElement instanceof HTMLElement)
      flushSync(() => activeElement.blur());
    if (event.button !== 0 || (mac && event.ctrlKey)) return;
    const start = pointOf({ x: event.clientX, y: event.clientY });
    if (hand) return instant.press(event, { kind: "pan", start, view });
    if (tool === "text") return;
    if (tool !== "select") return instant.press(event, { kind: "draw", start, tool });
    const handle = target.closest<HTMLElement>("[data-corner]");
    const [one] = chosen;
    if (handle && one) {
      const corner = CORNERS[Number(handle.dataset["corner"])];
      const { id, x, y, width, height } = one.layer;
      if (corner)
        instant.press(event, {
          kind: "resize",
          start,
          id,
          box: { x, y, width, height },
          corner,
          before: canvas.latest.current,
        });
      return;
    }
    const id = layerOf(target);
    const more = isMore(event);
    if (id === undefined) {
      if (!more) canvas.select([]);
      return drag.press(event, { kind: "marquee", start, base: more ? selected : new Set() });
    }
    let next = selected;
    if (more) {
      next = new Set(selected);
      if (next.has(id)) (next as Set<string>).delete(id);
      else (next as Set<string>).add(id);
      canvas.select(next);
    } else if (!selected.has(id)) {
      next = new Set([id]);
      canvas.select(next);
    }
    if (next.has(id))
      drag.press(event, {
        kind: "move",
        start,
        ids: movable(next),
        before: canvas.latest.current,
      });
  };
  /** 拖得动的：没锁住的，画框和里面的都选中时只算画框 */
  const movable = (ids: ReadonlySet<string>) =>
    new Set(
      placed
        .filter(
          ({ layer, parent }) => ids.has(layer.id) && !layer.locked && !ids.has(parent?.id ?? ""),
        )
        .map(({ layer }) => layer.id),
    );

  const click = (event: MouseEvent) => {
    if ((event.target as Element).closest("textarea") || hand) return;
    if (tool === "text") {
      const at = pointOf({ x: event.clientX, y: event.clientY });
      const box = { x: Math.round(at.x), y: Math.round(at.y) - 12, width: 1, height: 24 };
      const before = canvas.latest.current;
      canvas.setEditing({ id: canvas.draw("text", box, frameAt(layers, at)?.layer.id), before });
      return;
    }
    // 选了几个，在其中一个上点一下：只留它
    const id = layerOf(event.target);
    if (id !== undefined && selected.size > 1 && !isMore(event)) canvas.select([id]);
  };

  const edit = (id: string | undefined) => {
    const one = placed.find(({ layer }) => layer.id === id);
    if (one?.layer.kind === "text" && !one.layer.locked) canvas.setEditing({ id: one.layer.id });
  };

  // 工具条上换了工具，焦点还不在画布上时，按 Esc 也换回选择
  const { setTool } = canvas;
  useEffect(() => {
    if (tool === "select") return;
    const back = (event: globalThis.KeyboardEvent) => {
      const target = event.target as Element;
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (target === document.body || target.closest("[role=toolbar]")) setTool("select");
    };
    addEventListener("keydown", back);
    return () => removeEventListener("keydown", back);
  }, [tool, setTool]);

  const onKeyDown = (event: KeyboardEvent) => {
    pointed.current = false;
    if (event.target !== event.currentTarget || isComposing(event)) return;
    const arrow = ARROWS[event.key];
    if (arrow && !event.metaKey && !event.ctrlKey && !event.altKey) {
      const step = event.shiftKey ? 10 : 1;
      event.preventDefault();
      canvas.nudge({ x: arrow.x * step, y: arrow.y * step });
    } else if (event.key === "Enter" && !event.repeat && chosen.length === 1) {
      event.preventDefault();
      edit(chosen[0]?.layer.id);
    } else if ((event.key === "Backspace" || event.key === "Delete") && !event.repeat) {
      event.preventDefault();
      canvas.remove();
    } else if (event.key === "Escape") {
      if (tool !== "select") canvas.setTool("select");
      else if (selected.size) canvas.select([]);
      else return;
      event.preventDefault();
    }
  };

  const editor = placed.find(({ layer }) => layer.id === editing?.id);
  const single = chosen.length === 1 ? chosen[0] : undefined;
  return (
    <div
      ref={area}
      role="application"
      aria-label="画布"
      aria-description="在图层列表里选对象。方向键挪动，回车改文字，Delete 删除"
      tabIndex={0}
      onPointerDown={press}
      onPointerMove={(event) => {
        shift.current = event.shiftKey;
      }}
      onClickCapture={(event) => {
        drag.onClickCapture(event);
        instant.onClickCapture(event);
      }}
      onClick={click}
      onDoubleClick={(event) => {
        if (!hand && tool === "select") edit(layerOf(event.target));
      }}
      onContextMenuCapture={(event) => {
        if ((event.target as Element).closest("textarea") || !pointed.current) return;
        const id = layerOf(event.target);
        if (id === undefined) canvas.select([]);
        else if (!selected.has(id)) canvas.select([id]);
      }}
      onKeyDown={onKeyDown}
      onKeyUp={(event) => {
        if (ARROWS[event.key] && event.target === event.currentTarget) canvas.settle();
      }}
      className={cx(
        "absolute inset-0 touch-none overflow-clip rounded-ui-xl select-none",
        focusInner,
        hand
          ? dragging === "pan"
            ? "cursor-grabbing"
            : "cursor-grab"
          : tool === "text"
            ? "cursor-text"
            : tool === "select"
              ? "cursor-default"
              : "cursor-crosshair",
      )}
    >
      {layers.map((layer) =>
        layer.kind === "frame" && !layer.hidden ? (
          <FrameName
            key={layer.id}
            id={layer.id}
            name={layer.name}
            box={toScreen(layer, view)}
            locked={layer.locked}
          />
        ) : null,
      )}
      <div
        // 高对比度下也照文档自己的颜色画
        className="absolute top-0 left-0 origin-top-left forced-color-adjust-none"
        style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})` }}
      >
        <CanvasLayers layers={layers} editing={editing?.id ?? null} />
        {editing && editor?.layer.kind === "text" && (
          <CanvasTextEditor
            key={editor.layer.id}
            layer={editor.layer}
            box={editor.box}
            onWrite={(text, place) => canvas.write(editing.id, text, place)}
            onDone={() => {
              canvas.setEditing(null);
              canvas.finishWriting(editing);
              // 点到别的框里去的，不把焦点抢回来
              requestAnimationFrame(() => {
                if (document.activeElement === document.body) area.current?.focus();
              });
            }}
          />
        )}
      </div>
      {editing === null &&
        chosen.map(({ layer, box }) => (
          <Outline
            key={layer.id}
            box={toScreen(box, view)}
            handles={single !== undefined && !layer.locked && dragging !== "move"}
          />
        ))}
      {single && editing === null && !single.layer.hidden && (
        <SizeTag box={toScreen(single.box, view)} size={single.layer} />
      )}
      {sketch && (
        <div
          aria-hidden
          className={cx(
            "pointer-events-none absolute border border-ui-border-selected",
            dragging === "marquee" && "bg-ui-border-selected/10",
          )}
          style={place(toScreen(sketch, view))}
        />
      )}
    </div>
  );
}

const place = ({ x: left, y: top, width, height }: Box) => ({ left, top, width, height });

/** 画框上面的名称，点它选中整个画框 */
const FrameName = ({
  id,
  name,
  box,
  locked,
}: {
  id: string;
  name: string;
  box: Box;
  locked?: boolean;
}) => (
  <div
    data-layer={id}
    className={cx(
      "absolute truncate text-ui-xs text-ui-text-secondary",
      locked && "pointer-events-none",
    )}
    style={{ left: box.x, top: box.y - 20, maxWidth: Math.max(48, box.width) }}
  >
    {name}
  </div>
);

/** 选中框比对象大一圈：左右 4，上下 2 */
const Outline = ({ box, handles }: { box: Box; handles: boolean }) => (
  <div
    aria-hidden
    className="pointer-events-none absolute outline-[1.5px] -outline-offset-[0.75px] outline-ui-border-selected"
    style={{ left: box.x - 4, top: box.y - 2, width: box.width + 8, height: box.height + 4 }}
  >
    {handles &&
      CORNERS.map(({ left, top }, index) => (
        <span
          key={index}
          data-corner={index}
          className={cx(
            // 看得见的只有 8，点得到的大一圈
            "pointer-events-auto absolute size-2 rounded-ui-xs border-[1.5px] border-ui-border-selected bg-ui-bg-surface after:absolute after:-inset-1.5",
            left ? "-left-1" : "-right-1",
            top ? "-top-1" : "-bottom-1",
            left === top ? "cursor-nwse-resize" : "cursor-nesw-resize",
          )}
        />
      ))}
  </div>
);

const SizeTag = ({ box, size }: { box: Box; size: { width: number; height: number } }) => (
  <div
    aria-hidden
    className="pointer-events-none absolute -translate-x-1/2 rounded-ui-sm bg-ui-brand-solid px-1.5 py-0.5 font-ui-number text-ui-xs whitespace-nowrap text-ui-brand-on-solid forced-colors:outline"
    style={{ left: box.x + box.width / 2, top: box.y + box.height + 8 }}
  >
    {size.width} × {size.height}
  </div>
);
