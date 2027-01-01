"use client";

import type { ReactNode, Ref } from "react";
import { mergeClasses } from "./lib.ts";
import { NavLink } from "./nav-link.tsx";

/** 点了以后做什么：跳转传 href，别的传 onClick。跳转前还要做点什么时两个都传，例如标为已读 */
export type Target = {
  href?: string;
  /** 点了是下载文件，写保存成什么名字。这时不走路由 */
  download?: string;
  onClick?: () => void;
};

/**
 * 整块能点时加在 ActionTarget 上：点按范围铺满最近的一个 relative，焦点描边描在它的外面。
 * 块有圆角的，再写上同样的 after:rounded-*；紧挨着排的，加 focus-visible:after:-outline-offset-2 描在里面。
 * 块里另外的按钮、勾选写 relative z-1，浮在上面单独操作，不会套在链接里；列表行的左右两边自己处理好了
 */
export const stretched =
  "outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:outline-ui-border-focus";

export type ActionTargetProps = Target & {
  /** 一组里正在看的那一个 */
  current?: boolean;
  /** 点了是选中和取消时传 */
  pressed?: boolean;
  className?: string;
  children: ReactNode;
  ref?: Ref<HTMLElement>;
};

/** 有 href 时是链接，只有 onClick 时是按钮，都没有时只是文字 */
export function ActionTarget({
  href,
  download,
  onClick,
  current,
  pressed,
  className,
  children,
  ref,
}: ActionTargetProps) {
  if (href !== undefined)
    return (
      <NavLink
        ref={ref as Ref<HTMLAnchorElement>}
        href={href}
        download={download}
        onClick={onClick}
        aria-current={current || undefined}
        className={className}
      >
        {children}
      </NavLink>
    );
  if (onClick)
    return (
      <button
        ref={ref as Ref<HTMLButtonElement>}
        type="button"
        onClick={onClick}
        aria-current={current || undefined}
        aria-pressed={pressed}
        className={mergeClasses("text-left", className)}
      >
        {children}
      </button>
    );
  return <span className={className}>{children}</span>;
}
