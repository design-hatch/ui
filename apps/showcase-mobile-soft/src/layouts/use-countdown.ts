import { useEffect, useState } from "react";

/** 倒数还剩几秒。按结束的时刻算，切到别的应用再回来也不会慢 */
export function useCountdown(initial: number) {
  const [end, setEnd] = useState(() => Date.now() + initial * 1000);
  const [left, setLeft] = useState(initial);
  const running = left > 0;
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(
      () => setLeft(Math.max(0, Math.ceil((end - Date.now()) / 1000))),
      1000,
    );
    return () => clearInterval(timer);
  }, [end, running]);
  return {
    left,
    start: (seconds: number) => {
      setEnd(Date.now() + seconds * 1000);
      setLeft(seconds);
    },
  };
}
