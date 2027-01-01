// 不写 "use client"：stretched 是字符串，服务端的页面才能直接引用

import type { ReactNode, Ref } from "react";
import { cx } from "./lib.ts";
import { NavLink } from "./nav-link.tsx";

/** 点了以后做什么：跳转传 href，别的传 onClick。跳转前还要做点什么时两个都传，例如记下点了哪一个 */
export type Target = {
  href?: string;
  /** 在新窗口打开，读屏会说明。和 href 一起传 */
  external?: boolean;
  onClick?: () => void;
};

/**
 * 整块能点时加在 ActionTarget 上：点按范围铺满最近的一个 relative，焦点描边描在它的外面。
 * 块有圆角的，再写上同样的 after:rounded-*；紧挨着排的，加 focus-visible:after:-outline-offset-2 描在里面。
 * 块里另外的按钮、勾选写 relative z-1，浮在上面单独操作，不会套在链接里。
 * Card 靠 stretched 这个名字知道自己整张能点，悬停时加深影子
 */
export const stretched =
  "stretched outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:outline-(--ui-ground-focus)";

export type ActionTargetProps = Target & {
  /** 一组里正在看的那一个。正在看的页面传 "page" */
  current?: boolean | "page";
  /** 点了是选中和取消时传 */
  pressed?: boolean;
  className?: string;
  children: ReactNode;
  ref?: Ref<HTMLElement>;
};

/** 有 href 时是链接，只有 onClick 时是按钮，都没有时只是文字。读屏只念里面的字，所以套在标题上，不套整块 */
export function ActionTarget({
  href,
  external,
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
        external={external}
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
        className={cx("text-left", className)}
      >
        {children}
      </button>
    );
  return <span className={className}>{children}</span>;
}
