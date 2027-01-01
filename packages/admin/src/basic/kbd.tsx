"use client";

import { useSyncExternalStore } from "react";
import { isMac, mergeClasses } from "../common/lib.ts";

const MAC: Record<string, string> = {
  mod: "⌘",
  shift: "⇧",
  alt: "⌥",
  ctrl: "⌃",
  enter: "↵",
  esc: "Esc",
};
const OTHER: Record<string, string> = {
  mod: "Ctrl",
  shift: "Shift",
  alt: "Alt",
  ctrl: "Ctrl",
  enter: "Enter",
  esc: "Esc",
};

const never = () => () => {};

/** 当前是不是 Mac。在服务器上先按不是算，到浏览器里再换 */
export const useIsMac = () => useSyncExternalStore(never, isMac, () => false);

/** 把 mod+k 拆成要显示的键：Mac 是 ⌘ 和 K，其他是 Ctrl 和 K */
export function useKeyNames(keys: string): string[] {
  const names = useIsMac() ? MAC : OTHER;
  return keys.split("+").map((key) => names[key] ?? key.toUpperCase());
}

/** 写在菜单项、文字提示里的快捷键，一段字：Mac 是 ⌘D，其他是 Ctrl+D */
export const useKeyText = (keys: string) => useKeyNames(keys).join(useIsMac() ? "" : "+");

const ARIA: Record<string, string> = { shift: "Shift", alt: "Alt", ctrl: "Control" };

/** 写进 aria-keyshortcuts，读屏照着念：Mac 是 Meta+K，其他是 Control+K */
export function useAriaKeys(keys: string | undefined): string | undefined {
  const mod = useIsMac() ? "Meta" : "Control";
  return keys
    ?.split("+")
    .map((key) => (key === "mod" ? mod : (ARIA[key] ?? key.toUpperCase())))
    .join("+");
}

/** 快捷键 Kbd：keys 写成 mod+k 这样，mod 在 Mac 上是 ⌘，在 Windows 上是 Ctrl */
export function Kbd({ keys, className }: { keys: string; className?: string }) {
  return (
    <span className={mergeClasses("inline-flex shrink-0 gap-1", className)}>
      {useKeyNames(keys).map((name) => (
        <kbd
          key={name}
          className="inline-flex h-5 items-center justify-center rounded-ui-sm bg-ui-bg-page px-1.5 font-ui-number text-ui-xs font-ui-medium text-ui-text-secondary inset-ring inset-ring-ui-border-default forced-colors:border"
        >
          {name}
        </kbd>
      ))}
    </span>
  );
}
