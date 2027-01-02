import type { ReactNode } from "react";
import { cx } from "../common/lib.ts";

export const KEY_TONES = {
  default: {
    chip: "bg-(--ui-kbd-bg) text-ui-text-secondary shadow-(--ui-kbd-shadow)",
    plain: "text-(color:--ui-kbd-text)",
  },
  /** 深色底上，例如文字提示里 */
  inverse: {
    chip: "border border-ui-border-strong text-ui-text-inverse",
    plain: "text-ui-text-inverse",
  },
} as const;

export type KeyTone = keyof typeof KEY_TONES;

/** 单个键帽。录快捷键时，按下一个亮一个 */
export const KeyCap = ({ tone = "default", children }: { tone?: KeyTone; children: ReactNode }) => (
  <kbd
    className={cx(
      "inline-flex h-5 shrink-0 items-center justify-center rounded-ui-sm px-1.5 font-ui-sans text-ui-2xs font-ui-medium whitespace-nowrap forced-colors:border",
      KEY_TONES[tone].chip,
    )}
  >
    {children}
  </kbd>
);
