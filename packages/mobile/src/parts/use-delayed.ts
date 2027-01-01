import { useEffect, useState } from "react";

/**
 * 等够 delay 毫秒才变成真，变回假不用等。给加载用：很快就好的不闪一下。
 * 中途变回假再变成真，重新计时
 */
export function useDelayed(value: boolean, delay: number): boolean {
  const [waited, setWaited] = useState(false);
  if (!value && waited) setWaited(false);
  useEffect(() => {
    if (!value) return;
    const timer = setTimeout(() => setWaited(true), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return value && waited;
}
