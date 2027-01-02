"use client";

import { useEffect, useRef } from "react";

/** 当前是不是 Mac，只在浏览器里能用。要显示出来的用 shortcut-keys.ts */
export const isMac = () => /Mac|iPhone|iPad/.test(navigator.userAgent);

const EDITABLE = "input, textarea, select, [contenteditable]:not([contenteditable=false])";

/**
 * 在页面任何地方按下 mod+k 这样的快捷键时执行。mod 在 Mac 上是 ⌘，其他是 Ctrl。
 * 没有 mod 的（例如 / 或 c），正在输入文字时不触发
 */
export function useShortcut(keys: string | undefined, run: () => void) {
  const latest = useRef(run);
  useEffect(() => {
    latest.current = run;
  });
  useEffect(() => {
    if (!keys) return;
    const parts = keys.split("+");
    const onKeyDown = (event: KeyboardEvent) => {
      const mod = parts.includes("mod");
      const mac = isMac();
      if (
        // 浏览器自动填充时发的按键没有 key
        event.key?.toLowerCase() !== parts.at(-1) ||
        event.metaKey !== (mod && mac) ||
        event.ctrlKey !== (mod && !mac) ||
        event.shiftKey !== parts.includes("shift") ||
        event.altKey !== parts.includes("alt") ||
        (!mod && (event.target as Element).closest?.(EDITABLE))
      )
        return;
      event.preventDefault();
      // 按住不放只算一次
      if (!event.repeat) latest.current();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [keys]);
}
