"use client";

import { Ellipsis } from "lucide-react";
import type { ReactNode } from "react";
import { DropdownMenu, MenuItem } from "./dropdown-menu.tsx";
import { cx, focusInner, type IconComponent } from "../common/lib.ts";
import { NavLink } from "../common/nav-link.tsx";

export type TopBarProps = {
  /** 左边：有侧边菜单时放面包屑；用顶部导航时放标志、组织名和 TopMenu */
  children?: ReactNode;
  /** 右边：全局搜索，还有 TopActions 包着的图标按钮和账号 */
  end?: ReactNode;
  /** 手机上高 56，两边留 16 */
  narrow?: boolean;
};

/** 顶部栏 TopBar：高 48，底色和页面相同，下面紧接内容板，不随内容滚动，滚动时也不变样 */
export function TopBar({ children, end, narrow = false }: TopBarProps) {
  return (
    <header
      className={cx(
        "flex shrink-0 items-center bg-ui-bg-page ground-ui-page",
        narrow ? "h-14 gap-2 px-4" : "h-ui-bar gap-4 px-6",
      )}
    >
      <div className={cx("flex min-w-0 flex-1 items-center", narrow ? "gap-2" : "gap-4")}>
        {children}
      </div>
      {end}
    </header>
  );
}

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
};

/** 顶部导航和混合导航的一级菜单 */
export function TopMenu({ items, current }: TopMenuProps) {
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
              更多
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
    focusInner,
    selected
      ? "bg-ui-brand-solid font-ui-medium text-ui-brand-on-solid forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1"
      : "text-ui-text-primary transition-colors duration-ui-fast hover:bg-ui-bg-hover data-popup-open:bg-ui-bg-pressed",
  );
