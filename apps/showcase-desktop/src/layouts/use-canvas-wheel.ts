import { type RefObject, useEffect, useLayoutEffect, useRef } from "react";
import { type View, zoomAt } from "./canvas-zoom";

/** 一格滚轮最多当作滚了这么多，不然鼠标滚一下就缩放一大截 */
const NOTCH = 24;
/** 按行滚动的鼠标，一行当作多高 */
const LINE = 16;

/** WebKit 的触控板捏合，别的浏览器没有 */
type GestureEvent = MouseEvent & { scale: number };

/**
 * 在画布上滚动是挪画布，按着 ⌘ 或 Ctrl 滚、触控板捏合是缩放，以光标为准。
 * 要拦住浏览器自己的缩放和后退，所以自己监听，passive 写 false
 */
export function useCanvasWheel(
  area: RefObject<HTMLElement | null>,
  view: View,
  onViewChange: (view: View) => void,
) {
  const latest = useRef({ view, onViewChange });
  useLayoutEffect(() => {
    latest.current = { view, onViewChange };
  });
  useEffect(() => {
    const element = area.current;
    if (!element) return;
    const listening = new AbortController();
    const options = { passive: false, signal: listening.signal };
    /** 一帧里来了几下，后一下要接着前一下的算 */
    const go = (next: View) => {
      latest.current.view = next;
      latest.current.onViewChange(next);
    };
    const pointOf = ({ clientX, clientY }: MouseEvent) => {
      const { left, top } = element.getBoundingClientRect();
      return { x: clientX - left, y: clientY - top };
    };
    element.addEventListener(
      "wheel",
      (event) => {
        event.preventDefault();
        const { view: now } = latest.current;
        const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? LINE : 1;
        const [x, y] = [event.deltaX * unit, event.deltaY * unit];
        if (event.ctrlKey || event.metaKey) {
          const by = Math.max(-NOTCH, Math.min(NOTCH, y));
          go(zoomAt(now, pointOf(event), now.zoom * Math.exp(-by / 100)));
        } else {
          // Windows 上按着 Shift 滚，给的还是竖的
          const sideways = event.shiftKey && x === 0;
          go({ ...now, x: now.x - (sideways ? y : x), y: now.y - (sideways ? 0 : y) });
        }
      },
      options,
    );
    let before = 1;
    element.addEventListener(
      "gesturestart",
      (event) => {
        event.preventDefault();
        before = latest.current.view.zoom;
      },
      options,
    );
    element.addEventListener(
      "gesturechange",
      (event) => {
        event.preventDefault();
        const pinch = event as GestureEvent;
        go(zoomAt(latest.current.view, pointOf(pinch), before * pinch.scale));
      },
      options,
    );
    return () => listening.abort();
  }, [area]);
}
