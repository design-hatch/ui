import { type RefObject, useRef } from "react";
import { cx } from "@/components/ui/lib";
import { type Point, usePointerDrag } from "../layouts/use-pointer-drag";
import { MIN_SIZE, type Size } from "./screen-setup";

const EDGES = [
  { key: "right", x: true, y: false, className: "inset-y-0 left-full w-2.5 cursor-ew-resize" },
  { key: "bottom", x: false, y: true, className: "inset-x-0 top-full h-2.5 cursor-ns-resize" },
  { key: "corner", x: true, y: true, className: "top-full left-full size-4 cursor-nwse-resize" },
] as const;

/**
 * 窗口居中放在 room 这么宽的地方，把一条边拖到离最左边 edge 时，窗口该多宽。
 * 放得下时两边一起变，是光标移动的两倍；放不下以后靠左放，只往这一边变。高也一样算
 */
const lengthAt = (edge: number, room: number) => (edge <= room ? 2 * edge - room : edge);

/** 窗口右边、下边、右下角能拖的地方。露在窗口外面，不盖住里面的滚动条 */
export function ResizeEdges({
  area,
  padding,
  size,
  scale,
  onResize,
  onDraggingChange,
}: {
  /** 窗口居中放在它里面，放不下时它自己滚动 */
  area: RefObject<HTMLElement | null>;
  /** 它四边留的空 */
  padding: number;
  size: Size;
  scale: number;
  onResize: (size: Size) => void;
  onDraggingChange: (dragging: boolean) => void;
}) {
  /** 按下时光标离那条边多远，拖的时候一直保持 */
  const grab = useRef<Point>({ x: 0, y: 0 });
  const { press } = usePointerDrag<{ edge: (typeof EDGES)[number]; from: Size }>({
    instant: true,
    onMove({ edge, from }, at) {
      onDraggingChange(true);
      const box = area.current;
      if (!box) return;
      const { left, top } = box.getBoundingClientRect();
      const to = (cursor: number, start: number, room: number, least: number) =>
        Math.max(least, Math.round(lengthAt(cursor - start - padding, room - 2 * padding) / scale));
      onResize({
        width: edge.x
          ? to(at.x + grab.current.x, left - box.scrollLeft, box.clientWidth, MIN_SIZE.width)
          : from.width,
        height: edge.y
          ? to(at.y + grab.current.y, top - box.scrollTop, box.clientHeight, MIN_SIZE.height)
          : from.height,
      });
    },
    onDrop: () => onDraggingChange(false),
    onCancel({ from }) {
      onResize(from);
      onDraggingChange(false);
    },
  });
  return EDGES.map((edge) => (
    <div
      key={edge.key}
      // 不然焦点从框里跑出来，拖的时候整个窗口是没有焦点的灰色
      onMouseDown={(event) => event.preventDefault()}
      onPointerDown={(event) => {
        // 光标划过框、出了浏览器窗口，事件也还是给这条边
        event.currentTarget.setPointerCapture(event.pointerId);
        const { left, top } = event.currentTarget.getBoundingClientRect();
        grab.current = {
          x: edge.x ? left - event.clientX : 0,
          y: edge.y ? top - event.clientY : 0,
        };
        press(event, { edge, from: size });
      }}
      className={cx("absolute touch-none", edge.className)}
    />
  ));
}
