"use client";

import { type RefObject, useEffect, useRef } from "react";
import { usePlatform } from "@/components/ui/platform";
import {
  belongsTo,
  type KeyHolder,
  matchesShortcut,
  type Shortcut,
} from "@/components/ui/shortcut";

/** 复选、滑块这些也是 <input>，但写不了字 */
const TEXT =
  "textarea, [contenteditable]:not([contenteditable=false]), input:not([type=range], [type=checkbox], [type=radio], [type=button], [type=submit], [type=reset], [type=color], [type=file], [type=image])";
/** 开着的对话框、命令面板，见 parts/floating.ts 的 modalMark */
const MODAL = "[data-modal][data-open]";

/** 焦点在哪种控件里，它自己要用的键不当快捷键 */
function holderOf(target: EventTarget | null): KeyHolder | undefined {
  if (!(target instanceof Element)) return undefined;
  if (target.closest(TEXT)) return "text";
  if (target.closest("select, [role=combobox]")) return "select";
  return target.closest("input[type=range], [role=slider]") ? "slider" : undefined;
}

export type ShortcutOptions = {
  /** 写在对话框里的传 true。其他的在对话框开着时不触发，不然会改到底下的内容 */
  inDialog?: boolean;
  /** 只给某个控件用的，例如搜索框，传这个控件。它就在开着的对话框里时照常触发，不用写 inDialog */
  within?: RefObject<Element | null>;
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
 * （调了 preventDefault）不再执行，例如光标在正文里时 ⌘B 是加粗，不是收起侧边栏。
 * 正在写字时，打字、复制、撤销、删一行这些键也留给输入框，不用自己让开
 */
export function useShortcuts(
  commands: readonly KeyCommand[],
  { inDialog = false, within }: ShortcutOptions = {},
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
      const holder = holderOf(event.target);
      const hit = latest.current.find(
        ({ shortcut, disabled }) =>
          !disabled &&
          matchesShortcut(event, shortcut, platform) &&
          !(holder && belongsTo(holder, shortcut, platform)),
      );
      if (!hit) return;
      event.preventDefault();
      // 开着对话框时不执行，但要拦下来：漏给外壳的 ⌘W 会把整个窗口关掉
      const dialog = [...document.querySelectorAll(MODAL)].at(-1);
      if (dialog && !inDialog && !dialog.contains(within?.current ?? null)) return;
      // 按住不放只算一次
      if (!event.repeat) hit.run();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [platform, inDialog, within]);
}

/** 只有一个快捷键时用。disabled 时暂时不接 */
export function useShortcut(
  shortcut: Shortcut | undefined,
  run: () => void,
  { disabled, ...options }: ShortcutOptions & { disabled?: boolean } = {},
) {
  useShortcuts([{ shortcut, run, disabled }], options);
}
