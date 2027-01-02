"use client";

import { use } from "react";
import { mergeClasses } from "../common/lib.ts";
import { BadgeSlot } from "../parts/badge-slot.ts";

const pill =
  "inline-flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-ui-full px-1.5 text-ui-2xs font-ui-semibold forced-colors:outline";

const TONES = {
  error: { box: "bg-ui-error-solid text-ui-error-on-solid", dot: "bg-ui-error-solid" },
  brand: { box: "bg-ui-brand-muted text-ui-brand-text", dot: "bg-ui-brand-solid" },
  neutral: {
    box: "bg-(--ui-neutral-bg,var(--color-ui-bg-sunken)) text-ui-text-secondary",
    dot: "bg-ui-control-off",
  },
};

export type BadgeTone = keyof typeof TONES;

export type BadgeProps = {
  /** 数量。0 不显示，只说明数量的 neutral 照写 */
  count?: number;
  /** 超过它就写成 99+ 这样，默认 99。标签页要看清一共多少，传 Infinity */
  max?: number;
  /** 几个字的提醒，例如“新”。count 和 text 都不传就是圆点，只提醒有新内容 */
  text?: string;
  /** error 表示要处理，默认；neutral 只说明有多少；brand 不表示状态，例如“新” */
  tone?: BadgeTone;
  className?: string;
};

/** 徽标 Badge：数字、几个字，或者圆点。单独放时旁边要写清楚是什么的数量。放在 24 的头像、图标按钮上会自己变成圆点 */
export function Badge({ count, max = 99, text, tone = "error", className }: BadgeProps) {
  const small = use(BadgeSlot) === "small";
  if (count !== undefined && count <= 0 && tone !== "neutral") return null;
  const look = TONES[tone];
  const content =
    count === undefined ? text : count > max ? `${max}+` : count.toLocaleString("en-US");
  const dot = (
    <span
      data-dot
      className={mergeClasses(
        "inline-flex size-2 shrink-0 rounded-ui-full forced-colors:bg-[Highlight]",
        look.dot,
        className,
      )}
    />
  );
  if (!content) return dot;
  if (small)
    return (
      <>
        {tone !== "neutral" && dot}
        <span className="sr-only">{content}</span>
      </>
    );
  return (
    <span
      className={mergeClasses(
        pill,
        look.box,
        count !== undefined && "font-ui-number",
        // 一位数是正圆
        tone === "error" && count !== undefined && count < 10 && "px-0",
        className,
      )}
    >
      {content}
    </span>
  );
}
