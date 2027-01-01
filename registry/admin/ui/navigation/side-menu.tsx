"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { Dialog } from "@base-ui/react/dialog";
import { ChevronRight, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { overlayBox } from "@/components/ui/dialog";
import { DropdownMenu, MenuItem } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { cx, focusInner, type IconComponent } from "@/components/ui/lib";
import { NavLink, type RenderLink } from "@/components/ui/nav-link";
import { Tooltip } from "@/components/ui/tooltip";
import {
  drawerBackdropMotion,
  expandMotion,
  menuDrawerMotion,
} from "@/components/ui/parts/transitions";

type Entry = {
  key: string;
  label: string;
  /** 要处理的数量 */
  badge?: number;
  disabled?: boolean;
};

/** 二级菜单，没有图标 */
export type SideMenuChild = Entry & { href: string };

export type SideMenuItem = Entry & { icon: IconComponent } & (
    | { href: string; children?: undefined }
    | { /** 有二级时，点一级只是展开和收起，不跳转 */ children: readonly SideMenuChild[] }
  );

export type SideMenuGroup = {
  /** 只用来分类，不能点 */
  label?: string;
  items: readonly SideMenuItem[];
};

export type SideMenuProps = {
  groups: readonly SideMenuGroup[];
  /** 当前页面是哪一项的 key，可以是二级的 */
  current?: string;
  /** 顶部栏里已经有一级菜单时，这里只放它下面的二级，最上面写一级的名称 */
  title?: string;
  /** 放在最上面，一般是 OrgSwitcher */
  header?: ReactNode;
  account?: {
    name: string;
    /** 例如“管理员” */
    role?: string;
    src?: string;
    /** 点头像展开的菜单，内容同 DropdownMenu */
    menu?: ReactNode;
  };
  collapsed?: boolean;
  /** 传了才有收起按钮。要不要记住，由项目决定 */
  onCollapsedChange?: (collapsed: boolean) => void;
  renderLink?: RenderLink;
};

/** 侧边菜单 SideMenu：展开宽 240，收起后 64，最多两级。底色和页面相同，不描线。手机上用 SideMenuDrawer */
export const SideMenu = (props: SideMenuProps) => <Menu {...props} />;

export type SideMenuDrawerProps = Omit<SideMenuProps, "collapsed" | "onCollapsedChange"> & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 打开它的按钮不在了时，关掉以后焦点去哪里。不传或没有返回，就回到那个按钮 */
  focusAfterClose?: () => HTMLElement | null | undefined;
};

/**
 * 手机上的侧边菜单：从左边滑出来，宽 288。选了一页就收起；点遮罩、按 Esc、点收起按钮也收起，
 * 焦点回到打开它的按钮
 */
export function SideMenuDrawer({
  open,
  onOpenChange,
  focusAfterClose,
  ...menu
}: SideMenuDrawerProps) {
  const popup = useRef<HTMLDivElement>(null);
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className={cx(overlayBox, drawerBackdropMotion)} />
        <Dialog.Popup
          ref={popup}
          aria-label="菜单"
          initialFocus={() =>
            popup.current?.querySelector<HTMLElement>("a[aria-current=page]") ?? true
          }
          finalFocus={() => focusAfterClose?.() ?? true}
          onClick={({ target }) => {
            if ((target as Element).closest("a")) onOpenChange(false);
          }}
          className={cx(
            "fixed inset-y-0 left-0 z-50 box-content w-72 max-w-[85vw] bg-ui-bg-page pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] shadow-ui-lg outline-none forced-colors:border-r",
            menuDrawerMotion,
          )}
        >
          <Menu {...menu} fill onCollapsedChange={() => onOpenChange(false)} />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

type MenuProps = SideMenuProps & {
  /** 宽跟着外面走，放在抽屉里用 */
  fill?: boolean;
};

function Menu({
  groups,
  current,
  title,
  header,
  account,
  collapsed = false,
  onCollapsedChange,
  renderLink,
  fill = false,
}: MenuProps) {
  const toggleButton = useRef<HTMLButtonElement>(null);
  const toggled = useRef(false);
  // 收起和展开是两个按钮，点完让焦点跟到新的那个上
  useLayoutEffect(() => {
    if (toggled.current) toggleButton.current?.focus();
    toggled.current = false;
  }, [collapsed]);

  const toggle = onCollapsedChange && (
    <IconButton
      ref={toggleButton}
      icon={collapsed ? PanelLeftOpen : PanelLeftClose}
      label={collapsed ? "展开侧栏" : "收起侧栏"}
      size={account && !collapsed ? "sm" : "md"}
      tooltip="right"
      onClick={() => {
        toggled.current = true;
        onCollapsedChange(!collapsed);
      }}
    />
  );
  return (
    <aside
      className={cx(
        "flex h-full shrink-0 flex-col overflow-hidden bg-ui-bg-page px-3 pb-3 transition-[width] duration-ui-normal ease-ui-standard motion-reduce:transition-none",
        collapsed ? "w-16 pt-1" : fill ? "w-full" : title === undefined ? "w-60" : "w-52",
      )}
    >
      {/* 收起、展开时两种排法直接换，新的一种淡入；宽度变化中不折行 */}
      <div
        key={collapsed ? "collapsed" : "expanded"}
        className={cx(
          "flex min-h-0 flex-1 flex-col transition-opacity duration-ui-normal starting:opacity-0",
          collapsed ? "w-10" : fill ? "w-full" : title === undefined ? "w-54" : "w-46",
        )}
      >
        {header}
        {title !== undefined && !collapsed && (
          <h2 className="flex h-12 shrink-0 items-center px-3 text-ui-lg font-semibold text-ui-text-primary">
            {title}
          </h2>
        )}
        <nav
          aria-label={title ?? "主菜单"}
          className={cx(
            "flex min-h-0 flex-1 flex-col overflow-y-auto py-2 [scrollbar-width:none]",
            collapsed ? "gap-1" : "gap-0.5",
          )}
        >
          {groups.map((group, index) => (
            <div
              key={group.label ?? index}
              role={group.label ? "group" : undefined}
              aria-label={group.label}
              className={cx("flex flex-col", collapsed ? "gap-1" : "gap-0.5")}
            >
              {group.label && !collapsed && (
                <p
                  aria-hidden
                  className="px-3 pt-3 pb-1 text-ui-xs font-medium text-ui-text-tertiary"
                >
                  {group.label}
                </p>
              )}
              {group.items.map((item) =>
                collapsed ? (
                  <CollapsedItem
                    key={item.key}
                    item={item}
                    current={current}
                    renderLink={renderLink}
                  />
                ) : item.children ? (
                  <Branch key={item.key} item={item} current={current} renderLink={renderLink} />
                ) : (
                  <Leaf key={item.key} entry={item} current={current} renderLink={renderLink} />
                ),
              )}
            </div>
          ))}
        </nav>
        {(account || toggle) &&
          (collapsed ? (
            <div className="flex flex-col items-center gap-2">
              {toggle}
              {account && <Account {...account} compact />}
            </div>
          ) : (
            <div
              className={cx(
                "flex items-center",
                account ? "gap-2 border-t border-ui-border-default pt-2 pr-2" : "justify-end",
              )}
            >
              {account && <Account {...account} />}
              {toggle}
            </div>
          ))}
      </div>
    </aside>
  );
}

const row = cx("flex w-full shrink-0 items-center rounded-ui-md text-left text-ui-md", focusInner);
const live = "transition-colors duration-ui-fast hover:bg-ui-bg-hover";
const selectedLook =
  "bg-ui-brand-solid text-ui-brand-on-solid font-medium forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1";

type ItemProps<Item> = { item: Item; current?: string; renderLink?: RenderLink };

type LeafProps = {
  entry: (Entry & { icon?: IconComponent; href?: string }) | SideMenuChild;
  current?: string;
  renderLink?: RenderLink;
};

/** 能直接跳转的一行：没有二级的一级，或者二级 */
function Leaf({ entry, current, renderLink }: LeafProps) {
  const { key, label, badge, disabled, href = "" } = entry;
  const Icon = "icon" in entry ? entry.icon : undefined;
  const selected = key === current;
  const className = cx(
    row,
    "gap-2 px-3",
    Icon ? "h-9" : "h-8",
    disabled
      ? "text-ui-text-disabled"
      : selected
        ? selectedLook
        : cx(live, Icon ? "text-ui-text-primary" : "text-ui-text-secondary"),
  );
  const content = (
    <>
      {/* 二级的文字和一级对齐 */}
      {Icon ? (
        <Icon
          size={16}
          className={cx("shrink-0", !selected && !disabled && "text-ui-text-secondary")}
        />
      ) : (
        <span className="w-4 shrink-0" />
      )}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {badge !== undefined && <Count value={badge} selected={selected} />}
    </>
  );
  if (disabled)
    return (
      <span aria-disabled className={className}>
        {content}
      </span>
    );
  return (
    <NavLink
      href={href}
      renderLink={renderLink}
      aria-current={selected ? "page" : undefined}
      className={className}
    >
      {content}
    </NavLink>
  );
}

const Count = ({ value, selected }: { value: number; selected?: boolean }) => (
  <span
    className={cx("flex rounded-ui-full", selected && "ring-1 ring-ui-brand-on-solid")}
    aria-label={`${value} 项要处理`}
  >
    <Badge value={value} />
  </span>
);

/** 有二级的一级。二级里有当前页时默认展开，收起后图标和文字仍然标出来 */
function Branch({
  item,
  current,
  renderLink,
}: ItemProps<Extract<SideMenuItem, { children: readonly SideMenuChild[] }>>) {
  const { label, icon: Icon, badge, disabled, children } = item;
  const inside = children.some(({ key }) => key === current);
  const [open, setOpen] = useState(inside);
  const [last, setLast] = useState(current);
  // 从别处跳进来时自动展开
  if (last !== current) {
    setLast(current);
    if (inside) setOpen(true);
  }
  return (
    <Collapsible.Root open={open} onOpenChange={setOpen} disabled={disabled}>
      <Collapsible.Trigger
        className={cx(
          row,
          "group/branch h-9 gap-2 px-3",
          disabled ? "text-ui-text-disabled" : cx(live, "text-ui-text-primary"),
          inside && "font-medium",
        )}
      >
        <Icon
          size={16}
          className={cx(
            "shrink-0",
            !disabled && (inside ? "text-ui-brand-text" : "text-ui-text-secondary"),
          )}
        />
        <span className="min-w-0 flex-1 truncate">{label}</span>
        {badge !== undefined && <Count value={badge} />}
        <ChevronRight
          size={14}
          className={cx(
            "shrink-0 transition-[rotate] duration-ui-normal ease-ui-standard group-data-panel-open/branch:rotate-90 motion-reduce:transition-none",
            !disabled && "text-ui-text-secondary",
          )}
        />
      </Collapsible.Trigger>
      <Collapsible.Panel className={expandMotion}>
        <div className="flex flex-col gap-0.5 pt-0.5">
          {children.map((child) => (
            <Leaf key={child.key} entry={child} current={current} renderLink={renderLink} />
          ))}
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}

/** 收起后只留图标，名称用文字提示写出来；有二级的，点开在右侧选 */
function CollapsedItem({ item, current, renderLink }: ItemProps<SideMenuItem>) {
  const { key, label, icon: Icon, disabled, children } = item;
  const selected = key === current || children?.some((child) => child.key === current);
  const className = cx(
    "flex size-10 shrink-0 items-center justify-center rounded-ui-md",
    focusInner,
    disabled
      ? "text-ui-text-disabled"
      : selected
        ? selectedLook
        : cx(live, "text-ui-text-secondary data-popup-open:bg-ui-bg-pressed"),
  );
  const icon = <Icon size={20} />;
  if (disabled)
    return (
      <span role="img" aria-label={label} className={className}>
        {icon}
      </span>
    );
  if (children)
    return (
      <DropdownMenu
        side="right"
        trigger={
          <CollapsedBranch label={label} className={className}>
            {icon}
          </CollapsedBranch>
        }
      >
        {children.map((child) => (
          <MenuItem
            key={child.key}
            disabled={child.disabled}
            render={
              <NavLink
                href={child.href}
                renderLink={renderLink}
                aria-current={child.key === current ? "page" : undefined}
              />
            }
          >
            {child.label}
          </MenuItem>
        ))}
      </DropdownMenu>
    );
  return (
    <Tooltip label={label} placement="right">
      <NavLink
        href={item.href}
        renderLink={renderLink}
        aria-label={label}
        aria-current={key === current ? "page" : undefined}
        className={className}
      >
        {icon}
      </NavLink>
    </Tooltip>
  );
}

const CollapsedBranch = ({
  label,
  ...rest
}: React.ComponentProps<"button"> & { label: string }) => (
  <Tooltip label={label} placement="right">
    <button type="button" aria-label={label} {...rest} />
  </Tooltip>
);

function Account({
  name,
  role,
  src,
  menu,
  compact = false,
}: NonNullable<SideMenuProps["account"]> & { compact?: boolean }) {
  const avatar = <Avatar name={name} src={src} tone="surface" labelled={compact && !menu} />;
  const content = compact ? (
    avatar
  ) : (
    <>
      {avatar}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-ui-md font-medium text-ui-text-primary">{name}</span>
        {role && <span className="truncate text-ui-xs text-ui-text-secondary">{role}</span>}
      </span>
    </>
  );
  const className = cx(
    "flex items-center text-left",
    compact ? "rounded-ui-full" : "min-w-0 flex-1 gap-2 rounded-ui-md p-2",
  );
  if (!menu) return <div className={className}>{content}</div>;
  return (
    <DropdownMenu
      side={compact ? "right" : "top"}
      align={compact ? "end" : "start"}
      width="lg"
      trigger={
        <button
          type="button"
          aria-label={`账号，${name}`}
          className={cx(
            className,
            focusInner,
            !compact && cx(live, "data-popup-open:bg-ui-bg-pressed"),
          )}
        >
          {content}
        </button>
      }
    >
      {menu}
    </DropdownMenu>
  );
}
