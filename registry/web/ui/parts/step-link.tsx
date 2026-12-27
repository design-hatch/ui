"use client";

import { type ComponentProps, useLayoutEffect, useRef } from "react";
import { NavLink } from "@/components/ui/nav-link";

/**
 * 分页的上一页、下一页。到头时没有地方可去，从链接换成一段变灰的字。
 * 用键盘翻到头时，焦点跟着留在原处，不会掉回页面开头
 */
export function StepLink({
  off,
  href,
  rel,
  ...shared
}: ComponentProps<"a"> & { off: boolean; href: string }) {
  const own = useRef<HTMLElement | null>(null);
  const focused = useRef(false);
  useLayoutEffect(() => {
    if (focused.current && document.activeElement !== own.current)
      own.current?.focus({ preventScroll: true });
  }, [off]);

  const props = {
    ...shared,
    ref: (node: HTMLElement | null) => {
      own.current = node;
    },
    onFocus: () => {
      focused.current = true;
    },
    onBlur: () => {
      focused.current = false;
    },
  };
  return off ? (
    <span role="link" aria-disabled tabIndex={-1} {...props} />
  ) : (
    <NavLink {...props} href={href} rel={rel} />
  );
}
