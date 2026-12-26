"use client";

import { useEffect, useState } from "react";

/**
 * 倒数几秒，到了是 0，再调用第二个重新开始。每次都看现在几点，切到后台、合上电脑再回来也准。
 * 第一次只用传进来的数，服务端和浏览器的结果一样
 */
export function useCountdown(initial: number) {
  const [run, setRun] = useState({ seconds: initial });
  const [left, setLeft] = useState(initial);
  useEffect(() => {
    const end = Date.now() + run.seconds * 1000;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tick = () => {
      clearTimeout(timer);
      const ms = end - Date.now();
      setLeft(Math.max(0, Math.ceil(ms / 1000)));
      // 正好等到下一次变的时候
      if (ms > 0) timer = setTimeout(tick, ms % 1000 || 1000);
    };
    tick();
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [run]);
  return [left, (seconds: number) => setRun({ seconds })] as const;
}
