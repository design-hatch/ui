import { useEffect, useRef } from "react";

/**
 * 浮层开着时，在它外面按的那一下只是关掉它，不算点了下面的东西。
 * 返回的函数在处理点击时问一声：这一下是不是用来关浮层的
 */
export function useDismissPress(open: boolean) {
  const dismissing = useRef(false);
  useEffect(() => {
    if (!open) return;
    const mark = () => {
      dismissing.current = true;
      // 松手以后的那一下点击马上就来，等它过去
      const clear = () => setTimeout(() => (dismissing.current = false));
      addEventListener("pointerup", clear, { once: true });
      addEventListener("pointercancel", clear, { once: true });
    };
    // 比浮层自己先收到
    addEventListener("pointerdown", mark, { capture: true });
    return () => removeEventListener("pointerdown", mark, { capture: true });
  }, [open]);
  return () => dismissing.current;
}
