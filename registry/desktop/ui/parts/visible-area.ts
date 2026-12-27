import { type Layout, scrollToShow } from "@/components/ui/parts/list-geometry";

/** 从 body 的左上角量起，现在看得见的是哪一段，和 body 有多宽 */
export type Area = { top: number; height: number; width: number };

// 在页面上量滚到了哪里、把一项滚到看得见。body 是放各项的那一层，滚动的是它外面的哪一层不用管

/** 外面会裁掉内容的几层，从里到外。整个页面不算，它按窗口的大小算 */
export function framesOf(body: HTMLElement): HTMLElement[] {
  const frames: HTMLElement[] = [];
  for (let at = body.parentElement; at && at !== document.body; at = at.parentElement)
    if (getComputedStyle(at).overflowY !== "visible") frames.push(at);
  return frames;
}

/** 放在缩小了的预览里时，量到的是缩小以后的，要换回来 */
const zoomOf = (body: HTMLElement, { width }: DOMRect) => width / body.offsetWidth || 1;

/** 藏着的时候量不出来，返回 undefined */
export function areaOf(body: HTMLElement, frames: readonly HTMLElement[]): Area | undefined {
  const rect = body.getBoundingClientRect();
  if (rect.width === 0) return undefined;
  let top = 0;
  let bottom = innerHeight;
  for (const frame of frames) {
    const outer = frame.getBoundingClientRect();
    top = Math.max(top, outer.top);
    bottom = Math.min(bottom, outer.bottom);
  }
  const zoom = zoomOf(body, rect);
  return {
    top: (top - rect.top) / zoom,
    height: Math.max(0, bottom - top) / zoom,
    width: body.offsetWidth,
  };
}

/** 窗口里的一点，换成从 body 的左上角量起 */
export function pointIn(body: HTMLElement, at: { x: number; y: number }) {
  const rect = body.getBoundingClientRect();
  const zoom = zoomOf(body, rect);
  return { x: (at.x - rect.left) / zoom, y: (at.y - rect.top) / zoom };
}

/** 真的能滚的几层，从里到外 */
export function scrollersOf(frames: readonly HTMLElement[]): Element[] {
  const inner = frames.filter((frame) => /auto|scroll/.test(getComputedStyle(frame).overflowY));
  const page = document.scrollingElement;
  return [...inner, ...(page ? [page] : [])].filter(
    ({ scrollHeight, clientHeight }) => scrollHeight > clientHeight + 1,
  );
}

/** 滚动的那一层里只有这个列表。刚打开时只在这种情形下滚到选中的一项，不带着整个页面跳 */
export function fills(body: HTMLElement, frames: readonly HTMLElement[]): boolean {
  const [scroller] = scrollersOf(frames);
  return (
    scroller !== undefined &&
    scroller !== document.scrollingElement &&
    scroller.scrollHeight - body.offsetHeight < 64
  );
}

/** 滚到看得全这一项，已经看得全就不动。cover 是吸在顶上的表头有多高 */
export function revealItem(
  body: HTMLElement,
  frames: readonly HTMLElement[],
  layout: Layout,
  index: number,
  cover: number,
) {
  scrollersOf(frames).forEach((scroller, depth) => {
    const rect = body.getBoundingClientRect();
    const zoom = zoomOf(body, rect);
    const edge =
      scroller === document.scrollingElement
        ? 0
        : scroller.getBoundingClientRect().top + scroller.clientTop * zoom;
    const top = (edge - rect.top) / zoom;
    const next = scrollToShow(layout, index, top, scroller.clientHeight, depth === 0 ? cover : 0);
    if (Math.abs(next - top) >= 1) scroller.scrollBy({ top: next - top, behavior: "instant" });
  });
}
