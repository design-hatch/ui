"use client";

import { mergeClasses } from "../common/lib.ts";
import { usePlatform } from "../common/platform.tsx";
import { KEY_TONES, KeyCap, type KeyTone } from "../parts/key-cap.tsx";
import { type Shortcut, shortcutText } from "../common/shortcut.ts";
import { shortcutKeys } from "../parts/shortcut-keys.ts";

export type KbdProps = {
  /** 写成 mod+shift+k：mod 在 macOS 是 ⌘，在 Windows 是 Ctrl。两边不一样的写成对象 */
  shortcut: Shortcut;
  /** 说明文字、命令面板里用键帽，菜单里用纯文字 */
  type?: "chip" | "plain";
  /** 颜色跟着放在哪种底上走，只有深色的底要传 inverse */
  tone?: KeyTone;
  className?: string;
};

/** 按键提示 Kbd：macOS 写符号，Windows 写全键名。这个平台没有对应的键时不显示 */
export function Kbd({ shortcut, type = "chip", tone = "default", className }: KbdProps) {
  const platform = usePlatform();
  const keys = shortcutKeys(shortcut, platform);
  if (keys.length === 0) return null;
  if (type === "plain")
    return (
      <kbd
        className={mergeClasses(
          "shrink-0 font-ui-sans text-ui-xs whitespace-nowrap",
          KEY_TONES[tone].plain,
          className,
        )}
      >
        {shortcutText(shortcut, platform)}
      </kbd>
    );
  return (
    <kbd
      className={mergeClasses(
        "inline-flex shrink-0 items-center font-ui-sans",
        tone === "inverse" ? "gap-0.5" : "gap-1",
        className,
      )}
    >
      {keys.map((key) => (
        <KeyCap key={key} tone={tone}>
          {key}
        </KeyCap>
      ))}
    </kbd>
  );
}
