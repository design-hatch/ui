"use client";

import { ArrowUpRight } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cx, focusOuter, mergeClasses } from "../common/lib.ts";
import { NavLink, type NavLinkProps } from "../common/nav-link.tsx";
import { useDisabled } from "../parts/disabled.ts";

/** 悬停、按下不换字的颜色：实色底的那几个颜色拿来写字，深色下看不清 */
const LIVE = cx(
  "text-ui-brand-text transition-colors duration-ui-fast active:bg-ui-bg-pressed",
  focusOuter,
);

type Look = {
  /** 写在一段文字里：字号跟着那段文字，一直有下划线，能跟着换行 */
  inline?: boolean;
  disabled?: boolean;
  /** 写清楚去哪里、做什么，例如“查看详情” */
  children: ReactNode;
  className?: string;
};

export type LinkProps = Look &
  (
    | Omit<NavLinkProps, keyof Look | "style">
    | (Omit<ComponentProps<"button">, keyof Look | "style" | "type"> & {
        href?: undefined;
        external?: undefined;
      })
  );

/**
 * 链接 Link：一段能点的字，用于跳转，不用于提交。单独放的和表格里的，悬停时才出现下划线。
 * 不换页的小操作也用它，例如横幅里的“去接入”：只传 onClick，不传 href，读屏念按钮
 */
export function Link({ inline = false, disabled: own, children, className, ...rest }: LinkProps) {
  const disabled = useDisabled(own);
  const look = mergeClasses(
    "relative rounded-ui-sm underline-offset-4",
    inline ? "underline" : "inline-flex items-center gap-1 text-ui-md",
    disabled ? "text-ui-text-disabled" : LIVE,
    !disabled && (inline ? "hover:decoration-2" : "hover:underline"),
    className,
  );
  if (rest.href === undefined)
    return (
      <button {...rest} type="button" disabled={disabled} className={look}>
        {children}
      </button>
    );
  const content = (
    <>
      {children}
      {rest.external && (
        <ArrowUpRight
          size={14}
          className={inline ? "ml-0.5 inline align-[-0.125em]" : "shrink-0"}
        />
      )}
    </>
  );
  if (disabled)
    return (
      <span role="link" aria-disabled className={look}>
        {content}
        {rest.external && <span className="sr-only">（在新窗口打开）</span>}
      </span>
    );
  return (
    <NavLink {...rest} className={look}>
      {content}
    </NavLink>
  );
}
