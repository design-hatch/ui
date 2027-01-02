"use client";

import { Ellipsis } from "lucide-react";
import type { ReactNode } from "react";
import { DropdownMenu, MenuItem } from "./dropdown-menu.tsx";
import { cx, focusInner, focusOnBrand, type IconComponent, mergeClasses } from "../common/lib.ts";
import { NavLink } from "../common/nav-link.tsx";

export type TopBarProps = {
  /** 最左边：标志和组织名，或者手机上打开菜单、返回的按钮 */
  leading?: ReactNode;
  /** 页面标题，手机上用。电脑上标题写在页头里 */
  title?: ReactNode;
  /** 接在后面、占满中间：有侧边菜单时放面包屑，用顶部导航时放 TopMenu */
  children?: ReactNode;
  /** 右边：全局搜索，还有 TopActions 包着的图标按钮和账号 */
  trailing?: ReactNode;
  className?: string;
  /** content 是左边和中间，不含 trailing */
  classNames?: { content?: string; title?: string };
};

/**
 * 顶部栏 TopBar：高 48，底色和页面相同，下面紧接内容板，不随内容滚动，滚动时也不变样。
 * 手机上高 56，两边留 16
 */
export const TopBar = ({
  leading,
  title,
  children,
  trailing,
  className,
  classNames,
}: TopBarProps) => (
  <header
    className={mergeClasses(
      "flex h-ui-bar shrink-0 items-center gap-4 bg-ui-bg-page px-6 ground-ui-page max-md:h-14 max-md:gap-2 max-md:px-4",
      className,
    )}
  >
    <div
      className={mergeClasses(
        "flex min-w-0 flex-1 items-center gap-4 max-md:gap-2",
        classNames?.content,
      )}
    >
      {leading}
      {title && (
        <p
          className={mergeClasses(
            "min-w-0 truncate text-ui-lg font-ui-semibold text-ui-text-primary",
            classNames?.title,
          )}
        >
          {title}
        </p>
      )}
      {children}
    </div>
    {trailing}
  </header>
);

/** 右边挨着的几个图标按钮，最后是账号的头像 */
export const TopActions = ({ children }: { children: ReactNode }) => (
  <div className="flex shrink-0 items-center gap-1">{children}</div>
);

export type TopMenuItem = {
  key: string;
  label: string;
  href: string;
  icon?: IconComponent;
  disabled?: boolean;
};

/** 最多露出几个，多的收进“更多” */
const MAX = 7;

export type TopMenuProps = {
  items: readonly TopMenuItem[];
  /** 当前那一项的 key */
  current?: string;
  /** 放不下的收在这个按钮里 */
  moreLabel?: string;
};

/** 顶部导航和混合导航的一级菜单 */
export function TopMenu({ items, current, moreLabel = "更多" }: TopMenuProps) {
  const shown = items.length > MAX ? items.slice(0, MAX - 1) : items;
  const rest = items.slice(shown.length);
  const inRest = rest.some(({ key }) => key === current);
  return (
    // 放不下时左右滑，不盖住右边的
    <nav
      aria-label="主菜单"
      className="flex min-w-0 items-center gap-1 overflow-x-auto [scrollbar-width:none]"
    >
      {shown.map(({ key, label, href, icon: Icon, disabled }) => {
        const selected = key === current;
        const content = (
          <>
            {Icon && <Icon size={16} className="shrink-0" />}
            {label}
          </>
        );
        return disabled ? (
          <span key={key} aria-disabled className={cx(menuBox, "text-ui-text-disabled")}>
            {content}
          </span>
        ) : (
          <NavLink
            key={key}
            href={href}
            aria-current={selected ? "page" : undefined}
            className={menuItem(selected)}
          >
            {content}
          </NavLink>
        );
      })}
      {rest.length > 0 && (
        <DropdownMenu
          trigger={
            <button type="button" className={menuItem(inRest)}>
              {moreLabel}
              <Ellipsis size={16} />
            </button>
          }
        >
          {rest.map(({ key, label, href, icon, disabled }) => (
            <MenuItem key={key} icon={icon} disabled={disabled} render={<NavLink href={href} />}>
              {label}
            </MenuItem>
          ))}
        </DropdownMenu>
      )}
    </nav>
  );
}

const menuBox =
  "flex h-ui-control-sm shrink-0 items-center gap-1.5 rounded-ui-md px-3 text-ui-md whitespace-nowrap";
const menuItem = (selected: boolean) =>
  cx(
    menuBox,
    selected ? focusOnBrand : focusInner,
    selected
      ? "bg-ui-brand-solid font-ui-medium text-ui-brand-on-solid forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1"
      : "text-ui-text-primary transition-colors duration-ui-fast hover:bg-ui-bg-hover data-popup-open:bg-ui-bg-pressed",
  );
