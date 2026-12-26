import { useEffect, useRef } from "react";

/** 手指松开以后，点击要过一会儿才来。过了这么久还没来的，这一下就不会有点击了 */
const LATE = 400;

/**
 * 浮层开着时，在它外面按的那一下只是关掉它，不算点了下面的东西。
 * 返回的函数在处理点击时问一声：这一下是不是用来关浮层的
 */
export function useDismissPress(open: boolean) {
  const dismissing = useRef(false);
  /** 正在等哪一下的点击 */
  const waiting = useRef<AbortController>(undefined);
  useEffect(() => {
    if (!open) return;
    const mark = () => {
      waiting.current?.abort();
      const press = new AbortController();
      waiting.current = press;
      dismissing.current = true;
      const clear = () => {
        if (press.signal.aborted) return;
        press.abort();
        dismissing.current = false;
      };
      const listen = (name: string, listener: () => void) =>
        addEventListener(name, listener, { capture: true, signal: press.signal });
      // 点击先从这里经过，等下面的都问过了再清
      listen("click", () => setTimeout(clear));
      listen("pointerup", () => setTimeout(clear, LATE));
      listen("pointercancel", clear);
      // 又按了一下，和刚才那一下没有关系了
      listen("pointerdown", clear);
    };
    // 比浮层自己先收到
    addEventListener("pointerdown", mark, { capture: true });
    return () => removeEventListener("pointerdown", mark, { capture: true });
  }, [open]);
  return () => dismissing.current;
}
