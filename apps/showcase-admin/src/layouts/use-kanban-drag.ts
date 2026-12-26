import { type PointerEvent, type RefObject, useState } from "react";
import { flushSync } from "react-dom";
import { isMove, type Spot, spotAt } from "./task-order.ts";
import { type Point, usePointerDrag } from "./use-pointer-drag";

export type KanbanDrag = {
  id: string;
  /** 跟着光标走的那一张在屏幕上的位置和大小 */
  x: number;
  y: number;
  width: number;
  height: number;
  /** 现在松手会放到哪里。还在原来的位置时没有 */
  spot: Spot | undefined;
};

type Held = { id: string; box: DOMRect };

/**
 * 看板的拖动。列写 data-stage，列里滚动的那一块写 data-list，卡片写 data-card，
 * 空出来的位置什么都不写
 */
export function useKanbanDrag({
  board,
  shown,
  onDrop,
}: {
  board: RefObject<HTMLElement | null>;
  /** 看得见的卡片，照画出来的先后 */
  shown: readonly { id: string; stage: string }[];
  onDrop: (id: string, spot: Spot) => void;
}) {
  const [drag, setDrag] = useState<KanbanDrag>();

  const columnAt = ({ x, y }: Point) => {
    const column = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-stage]");
    return column && board.current?.contains(column) ? column : undefined;
  };
  const target = (id: string, at: Point): Spot | undefined => {
    const column = columnAt(at);
    const stage = column?.dataset["stage"];
    if (!column || stage === undefined) return undefined;
    const cards = [...column.querySelectorAll<HTMLElement>("[data-card]")]
      .filter((card) => card.dataset["card"] !== id)
      .map((card) => {
        const { top, height } = card.getBoundingClientRect();
        return { id: card.dataset["card"] ?? "", top, height };
      });
    return spotAt(stage, cards, at.y);
  };
  /** 松手以后焦点留在这张卡片上，它可能刚换了一列 */
  const settle = (id: string, change?: () => void) => {
    flushSync(() => {
      setDrag(undefined);
      change?.();
    });
    focusCard(board.current, id);
  };

  /** 松手会放到哪里。光标在两列中间、在看板外面时，还是刚才那个位置 */
  const spotFrom = (id: string, at: Point, before: KanbanDrag | undefined) => {
    const spot = target(id, at);
    if (!spot) return before?.spot;
    return isMove(shown, id, spot) ? spot : undefined;
  };

  const { press, onClickCapture } = usePointerDrag<Held>({
    onMove: ({ id, box }, at, from) =>
      setDrag((before) => ({
        id,
        x: box.left + at.x - from.x,
        y: box.top + at.y - from.y,
        width: box.width,
        height: box.height,
        spot: spotFrom(id, at, before),
      })),
    onDrop: ({ id }, at) => {
      const spot = spotFrom(id, at, drag);
      settle(id, spot && (() => onDrop(id, spot)));
    },
    onCancel: ({ id }) => settle(id),
    scrollers: (at) => [board.current, columnAt(at)?.querySelector("[data-list]")],
  });

  return {
    drag,
    /** 接在卡片上 */
    grab: (id: string) => ({
      onPointerDown: (event: PointerEvent<HTMLElement>) =>
        press(event, { id, box: event.currentTarget.getBoundingClientRect() }),
      onClickCapture,
    }),
  };
}

/** 焦点放到卡片的标题上，并让它露出来 */
export function focusCard(board: HTMLElement | null, id: string) {
  const card = board?.querySelector<HTMLElement>(`[data-card="${id}"]`);
  card?.querySelector<HTMLElement>("h3 button")?.focus({ preventScroll: true });
  card?.scrollIntoView({ block: "nearest", inline: "nearest" });
}
