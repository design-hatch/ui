"use client";

import { Ellipsis } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { BrandLogo } from "@/components/ui/brand-logo";
import { DropdownMenu, MenuItem } from "@/components/ui/dropdown-menu";
import { cx, focusInner, focusOuter, type IconComponent } from "@/components/ui/lib";
import { NavLink, type RenderLink } from "@/components/ui/nav-link";

export type TopBarProps = {
  /** 左边：有侧边菜单时放面包屑；用顶部导航时放 TopBrand 和 TopMenu */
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
        "flex shrink-0 items-center bg-ui-bg-page",
        narrow ? "h-14 gap-2 px-4" : "h-12 gap-4 px-6",
      )}
    >
      <div className={cx("flex min-w-0 flex-1 items-center", narrow ? "gap-2" : "gap-4")}>
        {children}
      </div>
      {end}
    </header>
  );
}

/** 右边挨着的几个图标按钮，最后是 AvatarButton */
export const TopActions = ({ children }: { children: ReactNode }) => (
  <div className="flex shrink-0 items-center gap-1">{children}</div>
);

/** 顶部栏右端的头像，当作 DropdownMenu 的 trigger，展开账号菜单 */
export function AvatarButton({
  name,
  src,
  ...rest
}: Omit<ComponentProps<"button">, "className" | "children"> & { name: string; src?: string }) {
  return (
    <button
      type="button"
      aria-label={`账号，${name}`}
      {...rest}
      className={cx("ml-2 rounded-ui-full", focusOuter)}
    >
      <Avatar name={name} src={src} tone="surface" />
    </button>
  );
}

/** 顶部导航最左边的标志和组织名 */
export const TopBrand = ({ name, logo = <BrandLogo /> }: { name: string; logo?: ReactNode }) => (
  <div className="flex shrink-0 items-center gap-2 pr-4">
    {logo}
    <span className="text-ui-lg font-semibold whitespace-nowrap text-ui-text-primary">{name}</span>
  </div>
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
  renderLink?: RenderLink;
};

/** 顶部导航和混合导航的一级菜单 */
export function TopMenu({ items, current, renderLink }: TopMenuProps) {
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
            renderLink={renderLink}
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
            <MenuItem
              key={key}
              icon={icon}
              disabled={disabled}
              render={<NavLink href={href} renderLink={renderLink} />}
            >
              {label}
            </MenuItem>
          ))}
        </DropdownMenu>
      )}
    </nav>
  );
}

const menuBox =
  "flex h-8 shrink-0 items-center gap-1.5 rounded-ui-md px-3 text-ui-md whitespace-nowrap";
const menuItem = (selected: boolean) =>
  cx(
    menuBox,
    focusInner,
    selected
      ? "bg-ui-brand-solid font-medium text-ui-brand-on-solid forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1"
      : "text-ui-text-primary transition-colors duration-ui-fast hover:bg-ui-bg-hover data-popup-open:bg-ui-bg-pressed",
  );
