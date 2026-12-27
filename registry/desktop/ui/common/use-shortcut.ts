"use client";

import { useEffect, useRef } from "react";
import { usePlatform } from "@/components/ui/platform";
import { matchesShortcut, type Shortcut, shortcutOn } from "@/components/ui/shortcut";

const EDITABLE = "input, textarea, select, [contenteditable]:not([contenteditable=false])";
/** 开着的对话框、命令面板，见 parts/floating.ts 的 modalMark */
const MODAL = "[data-modal][data-open]";

/** 输入框自己管的：全选、复制、撤销这些。对话框开着时也留给它 */
const EDITING = /^mod\+(shift\+)?[acvxyz]$/;

/** 没有修饰键、又会打出字或挪动光标的键：正在输入文字时不算快捷键。F2 这类照样算 */
const isTyping = (text: string) =>
  !/(^|\+)(mod|ctrl|alt)\+/.test(text) && !/^(shift\+)?f\d/.test(text);

export type ShortcutOptions = {
  /** 写在对话框里的传 true。其他的在对话框开着时不触发，不然会改到底下的内容 */
  inDialog?: boolean;
};

/** 一条能用按键触发的命令 */
export type KeyCommand = {
  shortcut?: Shortcut;
  run: () => void;
  /** 暂时不接 */
  disabled?: boolean;
};

/**
 * 在窗口任何地方按下快捷键时执行，一次登记一整张命令表。前面的先认。里面的控件已经处理过的
 * （调了 preventDefault）不再执行，例如光标在正文里时 ⌘B 是加粗，不是收起侧边栏
 */
export function useShortcuts(
  commands: readonly KeyCommand[],
  { inDialog = false }: ShortcutOptions = {},
) {
  const platform = usePlatform();
  const latest = useRef(commands);
  useEffect(() => {
    latest.current = commands;
  });
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      // 浏览器自动填充时发的按键没有 key；拼音选字的按键归输入法
      if (!event.key || event.isComposing || event.defaultPrevented) return;
      const typing = (event.target as Element).closest?.(EDITABLE);
      let text: string | undefined;
      const hit = latest.current.find(({ shortcut, disabled }) => {
        text = disabled ? undefined : shortcutOn(shortcut, platform)?.toLowerCase();
        return text && matchesShortcut(event, text, platform) && !(typing && isTyping(text));
      });
      if (!hit) return;
      if (!inDialog && document.querySelector(MODAL)) {
        // 不执行，也不漏给外壳：没人拦的 ⌘W 会把整个窗口关掉
        if (!typing || !EDITING.test(text ?? "")) event.preventDefault();
        return;
      }
      event.preventDefault();
      // 按住不放只算一次
      if (!event.repeat) hit.run();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [platform, inDialog]);
}

/** 只有一个快捷键时用。disabled 时暂时不接 */
export function useShortcut(
  shortcut: Shortcut | undefined,
  run: () => void,
  { disabled, ...options }: ShortcutOptions & { disabled?: boolean } = {},
) {
  useShortcuts([{ shortcut, run, disabled }], options);
}
