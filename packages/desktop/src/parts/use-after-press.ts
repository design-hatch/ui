"use client";

import { useCallback, useEffect, useRef } from "react";

const ENDS = ["pointerup", "pointercancel", "contextmenu"] as const;

/**
 * 鼠标正按着时，等这次点按结束再做；没按着就马上做。
 * 按别处才离开输入框的，红字这时冒出来会把下面的按钮顶走，松开时就点不到了。
 * 和 useLeaveOnPress 一起用时写在它前面，先知道按下了
 */
export function useAfterPress() {
  const pressed = useRef(false);
  const waiting = useRef<() => void>(undefined);
  useEffect(() => {
    const onDown = () => {
      pressed.current = true;
    };
    const onEnd = () => {
      pressed.current = false;
      const run = waiting.current;
      waiting.current = undefined;
      // 松开以后才轮到 click
      if (run) setTimeout(run);
    };
    window.addEventListener("pointerdown", onDown, true);
    for (const name of ENDS) window.addEventListener(name, onEnd, true);
    return () => {
      window.removeEventListener("pointerdown", onDown, true);
      for (const name of ENDS) window.removeEventListener(name, onEnd, true);
    };
  }, []);
  return useCallback((run: () => void) => {
    if (pressed.current) waiting.current = run;
    else run();
  }, []);
}
