"use client";

import { useEffect, useRef } from "react";
import { usePlatform } from "@/components/ui/platform";
import { matchesShortcut, type Shortcut, shortcutOn } from "@/components/ui/shortcut";

const EDITABLE = "input, textarea, select, [contenteditable]:not([contenteditable=false])";
/** 开着的对话框、命令面板，见 parts/floating.ts 的 modalMark */
const MODAL = "[data-modal][data-open]";

/** 没有修饰键、又会打出字或挪动光标的键：正在输入文字时不算快捷键。F2 这类照样算 */
const isTyping = (text: string) =>
  !/(^|\+)(mod|ctrl|alt)\+/.test(text) && !/^(shift\+)?f\d/.test(text);

export type ShortcutOptions = {
  /** 暂时不接 */
  disabled?: boolean;
  /** 写在对话框里的传 true。其他的在对话框开着时不触发，不然会改到底下的内容 */
  inDialog?: boolean;
};

/**
 * 在窗口任何地方按下快捷键时执行。里面的控件已经处理过的（调了 preventDefault）不再执行，
 * 例如光标在正文里时 ⌘B 是加粗，不是收起侧边栏
 */
export function useShortcut(
  shortcut: Shortcut | undefined,
  run: () => void,
  { disabled = false, inDialog = false }: ShortcutOptions = {},
) {
  const platform = usePlatform();
  const text = disabled ? undefined : shortcutOn(shortcut, platform)?.toLowerCase();
  const latest = useRef(run);
  useEffect(() => {
    latest.current = run;
  });
  useEffect(() => {
    if (!text) return;
    const onKeyDown = (event: KeyboardEvent) => {
      // 浏览器自动填充时发的按键没有 key；拼音选字的按键归输入法
      if (!event.key || event.isComposing || event.defaultPrevented) return;
      if (!matchesShortcut(event, text, platform)) return;
      if (isTyping(text) && (event.target as Element).closest?.(EDITABLE)) return;
      if (!inDialog && document.querySelector(MODAL)) return;
      event.preventDefault();
      // 按住不放只算一次
      if (!event.repeat) latest.current();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [text, platform, inDialog]);
}
