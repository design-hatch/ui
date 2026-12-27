"use client";

import type { ReactNode } from "react";
import { cx } from "@/components/ui/lib";
import { usePlatform } from "@/components/ui/platform";
import { type Shortcut, shortcutKeys, shortcutText } from "@/components/ui/shortcut";

const TONES = {
  /** 白卡片里 */
  default: { chip: "bg-ui-bg-sunken text-ui-text-secondary", plain: "text-ui-text-tertiary" },
  /** 深色底上，例如文字提示里 */
  inverse: {
    chip: "border border-ui-border-strong text-ui-text-inverse",
    plain: "text-ui-text-inverse",
  },
  /** 窗口底色、凹陷底上 */
  raised: {
    chip: "bg-ui-bg-raised text-ui-text-secondary shadow-ui-sm",
    plain: "text-ui-text-secondary",
  },
} as const;

export type KbdProps = {
  /** 写成 mod+shift+k：mod 在 macOS 是 ⌘，在 Windows 是 Ctrl。两边不一样的写成对象 */
  shortcut: Shortcut;
  /** 说明文字、命令面板里用键帽，菜单里用纯文字 */
  type?: "chip" | "plain";
  /** 放在什么底上 */
  tone?: keyof typeof TONES;
  className?: string;
};

/** 单个键帽。录快捷键时，按下一个亮一个 */
export const KeyCap = ({
  tone = "default",
  children,
}: Pick<KbdProps, "tone"> & { children: ReactNode }) => (
  <kbd
    className={cx(
      "inline-flex h-5 shrink-0 items-center justify-center rounded-ui-sm px-1.5 font-ui-sans text-ui-2xs font-medium whitespace-nowrap forced-colors:border",
      TONES[tone].chip,
    )}
  >
    {children}
  </kbd>
);

/** 按键提示 Kbd：macOS 写符号，Windows 写全键名。这个平台没有对应的键时不显示 */
export function Kbd({ shortcut, type = "chip", tone = "default", className }: KbdProps) {
  const platform = usePlatform();
  const keys = shortcutKeys(shortcut, platform);
  if (keys.length === 0) return null;
  if (type === "plain")
    return (
      <kbd
        className={cx(
          "shrink-0 font-ui-sans text-ui-xs whitespace-nowrap",
          TONES[tone].plain,
          className,
        )}
      >
        {shortcutText(shortcut, platform)}
      </kbd>
    );
  return (
    <kbd
      className={cx(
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
