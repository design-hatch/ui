import { useEffect, useState } from "react";

const secondsTo = (until: number) => Math.max(0, Math.ceil((until - Date.now()) / 1000));

/** 离 until 这个时刻还有几秒，到了是 0。每次都看现在几点，切到后台、合上电脑再回来也准 */
export function useCountdown(until: number) {
  const [seconds, setSeconds] = useState(() => secondsTo(until));
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      clearTimeout(timer);
      setSeconds(secondsTo(until));
      const left = until - Date.now();
      // 正好等到下一次变的时候
      if (left > 0) timer = setTimeout(tick, left % 1000 || 1000);
    };
    tick();
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [until]);
  return seconds;
}
