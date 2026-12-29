import { type RefObject, useEffect, useLayoutEffect, useRef } from "react";

/** 滚了这么多算一档。触控板捏合一次只给几个像素，要攒着 */
const STEP = 50;
/** 停这么久就算新的一次，单位毫秒 */
const REST = 200;
/** 捏到这么大、这么小算一档 */
const WIDER = 1.25;
const NARROWER = 0.8;

/**
 * ⌘（Windows 是 Ctrl）加滚轮、触控板捏合：每滚过一档叫一次，1 是放大，-1 是缩小。
 * 不拦的话浏览器会缩放整个窗口
 */
export function useWheelZoom(box: RefObject<HTMLElement | null>, onStep: (by: 1 | -1) => void) {
  const latest = useRef(onStep);
  useLayoutEffect(() => {
    latest.current = onStep;
  });
  useEffect(() => {
    const element = box.current;
    if (!element) return;
    let sum = 0;
    let last = 0;
    const onWheel = (event: WheelEvent) => {
      // Chromium 的捏合在两个系统上都写成按着 Ctrl 的滚轮
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      if (event.timeStamp - last > REST) sum = 0;
      last = event.timeStamp;
      sum += event.deltaY;
      if (Math.abs(sum) < STEP) return;
      latest.current(sum < 0 ? 1 : -1);
      sum = 0;
    };
    // WebKit（Safari、macOS 上的 Tauri）的捏合是另外两个事件，写着从开始到现在的倍数
    let before = 1;
    const onPinchStart = (event: Event) => {
      event.preventDefault();
      before = 1;
    };
    const onPinch = (event: Event) => {
      event.preventDefault();
      const { scale } = event as Event & { scale: number };
      const by = scale / before;
      if (by < WIDER && by > NARROWER) return;
      before = scale;
      latest.current(by > 1 ? 1 : -1);
    };
    const listening = new AbortController();
    const options = { passive: false, signal: listening.signal };
    element.addEventListener("wheel", onWheel, options);
    element.addEventListener("gesturestart", onPinchStart, options);
    element.addEventListener("gesturechange", onPinch, options);
    return () => listening.abort();
  }, [box]);
}
