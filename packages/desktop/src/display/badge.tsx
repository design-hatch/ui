"use client";

import { use } from "react";
import { cx, mergeClasses } from "../common/lib.ts";
import { BadgePlace } from "../parts/badge-place.ts";

const pill = "h-4 min-w-4 px-1.5";
const LOOKS = {
  count: cx(pill, "bg-ui-error-solid font-ui-number text-ui-error-on-solid"),
  // 选中的行、侧边栏选中的一项里换白底。它本来就是灰的，窗口失去焦点时也不换回去
  muted: cx(
    pill,
    "bg-ui-bg-sunken font-ui-number text-ui-text-secondary in-data-picked:bg-ui-bg-surface",
  ),
  text: cx(pill, "bg-ui-error-solid text-ui-error-on-solid"),
  // 高对比度下底色会去掉，指定系统的颜色才看得见
  dot: "size-2 bg-ui-error-solid forced-colors:bg-[Highlight]",
};

export type BadgeProps = { className?: string } & (
  | { /** 只提醒有新内容 */ type: "dot" }
  | {
      /** count 是红底，表示没看的有几条，是 0 时不显示；muted 是灰底，只说明有多少 */
      type?: "count" | "muted";
      value: number;
      /** 超过它就写成 99+ 这样，默认 99。要看清一共多少时传 Infinity */
      max?: number;
    }
  | { /** 几个字的提醒，例如“新” */ type: "text"; value: string }
);

/** 徽标 Badge：旁边要有文字说明是什么的数量，读屏只会念这个数。放在收起的侧边栏里会自己变成圆点 */
export function Badge(props: BadgeProps) {
  const type = props.type ?? "count";
  const value = "value" in props ? props.value : undefined;
  const max = "max" in props ? (props.max ?? 99) : 99;
  const place = use(BadgePlace);
  if (type === "count" && typeof value === "number" && value <= 0) return null;
  if (place === "folded") {
    if (type === "muted") return null;
    return (
      <>
        <span className={mergeClasses("shrink-0 rounded-ui-full", LOOKS.dot, props.className)} />
        <span className="sr-only">有新内容</span>
      </>
    );
  }
  return (
    <span
      className={mergeClasses(
        "inline-flex shrink-0 items-center justify-center rounded-ui-full text-ui-2xs font-ui-semibold whitespace-nowrap",
        // 不用 border：高对比度下文字会垫一块底，把它盖掉一截
        type !== "dot" && "forced-colors:outline",
        LOOKS[type],
        type === "muted" && place === "solid" && "not-in-data-window-inactive:text-ui-brand-text",
        props.className,
      )}
    >
      {typeof value !== "number" ? value : value > max ? `${max}+` : value.toLocaleString("en-US")}
    </span>
  );
}
