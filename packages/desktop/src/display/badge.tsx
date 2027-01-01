"use client";

import { use } from "react";
import { cx, mergeClasses } from "../common/lib.ts";
import { BadgePlace } from "../parts/badge-place.ts";

const pill = "h-4 min-w-4 px-1.5";
const TONES = {
  error: { box: "bg-ui-error-solid text-ui-error-on-solid", dot: "bg-ui-error-solid" },
  neutral: {
    // 选中的行、侧边栏选中的一项里换白底。它本来就是灰的，窗口失去焦点时也不换回去
    box: "bg-ui-bg-sunken text-ui-text-secondary in-data-picked:bg-ui-bg-surface",
    dot: "bg-ui-text-disabled",
  },
};
// 高对比度下底色会去掉，指定系统的颜色才看得见
const dot = "size-2 forced-colors:bg-[Highlight]";

export type BadgeTone = keyof typeof TONES;

export type BadgeProps = {
  /** 数量。是 0 时不显示，只说明数量的 neutral 照写 */
  count?: number;
  /** 超过它就写成 99+ 这样，默认 99。要看清一共多少时传 Infinity */
  max?: number;
  /** 几个字的提醒，例如“新”。count 和 text 都不传就是圆点，只提醒有新内容 */
  text?: string;
  /** error 是红底，表示没看的、要处理的，默认；neutral 是灰底，只说明有多少 */
  tone?: BadgeTone;
  className?: string;
};

/** 徽标 Badge：旁边要有文字说明是什么的数量，读屏只会念这个数。放在收起的侧边栏里会自己变成圆点 */
export function Badge({ count, max = 99, text, tone = "error", className }: BadgeProps) {
  const place = use(BadgePlace);
  const look = TONES[tone];
  if (count !== undefined && count <= 0 && tone !== "neutral") return null;
  if (place === "folded") {
    if (tone === "neutral") return null;
    return (
      <>
        <span className={mergeClasses("shrink-0 rounded-ui-full", dot, look.dot, className)} />
        <span className="sr-only">有新内容</span>
      </>
    );
  }
  const filled = count !== undefined || Boolean(text);
  return (
    <span
      className={mergeClasses(
        "inline-flex shrink-0 items-center justify-center rounded-ui-full text-ui-2xs font-ui-semibold whitespace-nowrap",
        // 不用 border：高对比度下文字会垫一块底，把它盖掉一截
        filled ? cx(pill, "forced-colors:outline", look.box) : cx(dot, look.dot),
        count !== undefined && "font-ui-number",
        filled &&
          tone === "neutral" &&
          place === "solid" &&
          "not-in-data-window-inactive:text-ui-brand-text",
        className,
      )}
    >
      {count === undefined ? text : count > max ? `${max}+` : count.toLocaleString("en-US")}
    </span>
  );
}
