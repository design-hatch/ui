"use client";

import { mergeClasses } from "../common/lib.ts";
import { useKeyNames } from "../parts/shortcut-keys.ts";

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
