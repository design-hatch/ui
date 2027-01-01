"use client";

import { type ReactNode, use, useId, useLayoutEffect } from "react";
import { focusInner, mergeClasses } from "../common/lib.ts";
import { NavLink, type NavLinkProps } from "../common/nav-link.tsx";
import { MenuAlignContext } from "../parts/menu-align.ts";

const PANELS = {
  columns: "flex w-[min(var(--width-ui-page),calc(100vw-4rem))] gap-4 rounded-ui-3xl p-6",
  list: "w-84 rounded-ui-2xl p-3",
};

export type MegaMenuProps = {
  /**
   * columns 和页面内容一样宽，一组一栏，平分宽度，最多五栏。四栏起每栏不到 250，说明要短。
   * list 是一列，左边和这一项对齐，宽 336
   */
  variant?: keyof typeof PANELS;
  /** 几个 MegaMenuGroup。最右边还可以放别的，例如一张推荐的 Card，自己写宽度和 shrink-0 */
  children: ReactNode;
  /** 例如宽度、留白 */
  className?: string;
};

/**
 * 下拉大菜单 MegaMenu：入口多于五个时分组放，写在 HeaderNavItem 的 menu 里，手机上换成 Drawer。
 * 悬停和键盘都能打开，方向键在各个链接之间移动，点了链接自己收起，卡片和按钮里的链接也一样
 */
export function MegaMenu({ variant = "columns", children, className }: MegaMenuProps) {
  const alignTo = use(MenuAlignContext);
  useLayoutEffect(() => {
    alignTo(variant === "list" ? "item" : "page");
  }, [alignTo, variant]);
  return (
    <div
      className={mergeClasses(
        "ground-ui-raised bg-ui-bg-raised shadow-ui-lg forced-colors:border",
        PANELS[variant],
        className,
      )}
    >
      {children}
    </div>
  );
}

export type MegaMenuGroupProps = {
  /** 组名，例如“协作”。只有一组时不写 */
  title?: ReactNode;
  /** 几个 MegaMenuLink */
  children: ReactNode;
  className?: string;
  classNames?: { title?: string };
};

/** 大菜单里的一组，分栏时就是一栏 */
export function MegaMenuGroup({ title, children, className, classNames }: MegaMenuGroupProps) {
  const id = useId();
  return (
    <div className={mergeClasses("flex min-w-0 flex-1 flex-col gap-1", className)}>
      {title && (
        <p
          id={id}
          className={mergeClasses(
            "px-3 py-1 text-ui-sm font-ui-medium text-ui-text-tertiary",
            classNames?.title,
          )}
        >
          {title}
        </p>
      )}
      <ul aria-labelledby={title ? id : undefined} className="flex flex-col gap-1">
        {children}
      </ul>
    </div>
  );
}

export type MegaMenuLinkProps = Omit<NavLinkProps, "className" | "style" | "aria-current"> & {
  /** 正在看的那一页 */
  current?: boolean;
  /** 左边，例如 <FeatureIcon size="sm" /> */
  leading?: ReactNode;
  /** 名称直接写。下面加一句说明时，自己写小一号的字：text-ui-md font-ui-regular text-ui-text-secondary */
  children: ReactNode;
  className?: string;
  classNames?: {
    /** 右边那一块：几行字之间的间隔 */
    content?: string;
  };
};

/** 大菜单里的一条，放进 MegaMenuGroup */
export const MegaMenuLink = ({
  current = false,
  leading,
  children,
  className,
  classNames,
  ...link
}: MegaMenuLinkProps) => (
  <li>
    <NavLink
      {...link}
      aria-current={current ? "page" : undefined}
      className={mergeClasses(
        // 直接放图标时和第一行字对齐
        "flex gap-3 rounded-ui-xl p-3 [&>svg]:mt-0.5 [&>svg]:shrink-0 text-ui-lg font-ui-semibold transition-colors duration-ui-fast",
        current
          ? "bg-ui-brand-muted text-ui-brand-text [--ui-feature-icon-bg:var(--color-ui-bg-raised)] forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1"
          : "text-ui-text-primary hover:bg-ui-bg-hover active:bg-ui-bg-pressed",
        focusInner,
        className,
      )}
    >
      {leading}
      <span
        // 只有名称一行、左边的图标更高时，名称在中间
        className={mergeClasses(
          "flex min-w-0 flex-col justify-center gap-0.5",
          classNames?.content,
        )}
      >
        {children}
      </span>
    </NavLink>
  </li>
);
