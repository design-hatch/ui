"use client";

import { useSyncExternalStore } from "react";
import { today } from "@/components/ui/date";

const DAY = 86_400_000;

/** 过了半夜说一声。电脑睡着时定时器不走，所以回到窗口时也看一眼 */
function subscribe(changed: () => void) {
  let timer = 0;
  const wait = () => {
    const now = new Date();
    const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime();
    timer = window.setTimeout(
      () => {
        changed();
        wait();
      },
      Math.min(Math.max(next - now.getTime(), 1000), DAY),
    );
  };
  wait();
  window.addEventListener("focus", changed);
  document.addEventListener("visibilitychange", changed);
  return () => {
    window.clearTimeout(timer);
    window.removeEventListener("focus", changed);
    document.removeEventListener("visibilitychange", changed);
  };
}

/** 今天是哪一天。桌面应用常常开着过夜，到了第二天会跟着换 */
export const useToday = () => useSyncExternalStore(subscribe, today, today);
