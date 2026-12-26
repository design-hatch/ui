import { type PointerEvent, type RefObject, useState } from "react";
import { flushSync } from "react-dom";
import type { ScheduleItem } from "./schedule-item";
import {
  type Block,
  drawn,
  endedAt,
  minutesAt,
  minutesInto,
  movedTo,
  type Span,
} from "./schedule-time.ts";
import { type Point, usePointerDrag } from "./use-pointer-drag";

type Held =
  /** 在空着的地方拖出一段新的 */
  | { kind: "draw"; day: string; minutes: number }
  /** 整块挪，offset 是抓的地方离整件的开头几分钟 */
  | { kind: "move"; item: ScheduleItem; offset: number }
  /** 拖下边改长短 */
  | { kind: "stretch"; item: ScheduleItem; day: string };

/** 拖到一半的样子：哪一件、现在是什么时间。没有 item 是正在拖出来的新的 */
export type ScheduleDraft = { kind: Held["kind"]; item?: ScheduleItem; span: Span };

/** 周视图和日视图的拖动，都按 15 分钟对齐 */
export function useScheduleDrag({
  scroller,
  grid,
  days,
  onDraw,
  onChange,
}: {
  /** 上下滚动的那一块 */
  scroller: RefObject<HTMLElement | null>;
  /** 从 0 点到 24 点的那一块，不算左边的时间 */
  grid: RefObject<HTMLElement | null>;
  days: readonly string[];
  onDraw: (span: Span) => void;
  onChange: (item: ScheduleItem, span: Span) => void;
}) {
  const [draft, setDraft] = useState<ScheduleDraft>();

  /** 光标在哪一天的几分。出了格子的算在最近的边上 */
  const at = ({ x, y }: Point) => {
    const box = grid.current?.getBoundingClientRect();
    if (!box) return { day: days[0] ?? "", minutes: 0 };
    const index = Math.floor(((x - box.left) / box.width) * days.length);
    return {
      day: days[Math.min(Math.max(index, 0), days.length - 1)] ?? "",
      minutes: minutesAt(y - box.top),
    };
  };
  const spanOf = (held: Held, point: Point): Span => {
    const { day, minutes } = at(point);
    switch (held.kind) {
      case "draw":
        return drawn(held.day, held.minutes, minutes);
      case "move":
        return movedTo(held.item, day, minutes - held.offset);
      case "stretch":
        return endedAt(held.item, held.day, minutes);
    }
  };

  const { press, onClickCapture } = usePointerDrag<Held>({
    onMove: (held, point) =>
      setDraft({
        kind: held.kind,
        span: spanOf(held, point),
        ...("item" in held && { item: held.item }),
      }),
    onDrop: (held, point) => {
      const span = spanOf(held, point);
      const item = "item" in held ? held.item : undefined;
      flushSync(() => {
        setDraft(undefined);
        if (!item) onDraw(span);
        else if (span.start !== item.start || span.end !== item.end) onChange(item, span);
      });
      if (item) focusEvent(grid.current, item.id);
    },
    onCancel: (held) => {
      flushSync(() => setDraft(undefined));
      if ("item" in held) focusEvent(grid.current, held.item.id);
    },
    scrollers: () => [scroller.current],
  });

  const point = (event: PointerEvent) => ({ x: event.clientX, y: event.clientY });
  return {
    draft,
    onClickCapture,
    /** 这一下点在几分 */
    at,
    draw: (event: PointerEvent) => press(event, { kind: "draw", ...at(point(event)) }),
    move: (event: PointerEvent, { item }: Block<ScheduleItem>) => {
      const { day, minutes } = at(point(event));
      press(event, { kind: "move", item, offset: minutesInto(item, day, minutes) });
    },
    stretch: (event: PointerEvent, item: ScheduleItem, day: string) => {
      // 不然整块也会跟着挪
      event.stopPropagation();
      press(event, { kind: "stretch", item, day });
    },
  };
}

/** 焦点放到这件日程上，它可能换了一天 */
export const focusEvent = (root: HTMLElement | null, id: string) =>
  root?.querySelector<HTMLElement>(`[data-event="${id}"] button`)?.focus({ preventScroll: true });
