"use client";

import { useEffect, useRef } from "react";

/** 在页面任何地方按下 mod+k 这样的快捷键时执行。mod 在 Mac 上是 ⌘，其他是 Ctrl */
export function useShortcut(keys: string | undefined, run: () => void) {
  const latest = useRef(run);
  useEffect(() => {
    latest.current = run;
  });
  useEffect(() => {
    if (!keys) return;
    const parts = keys.split("+");
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key.toLowerCase() !== parts.at(-1) ||
        (event.metaKey || event.ctrlKey) !== parts.includes("mod") ||
        event.shiftKey !== parts.includes("shift") ||
        event.altKey !== parts.includes("alt")
      )
        return;
      event.preventDefault();
      latest.current();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [keys]);
}
