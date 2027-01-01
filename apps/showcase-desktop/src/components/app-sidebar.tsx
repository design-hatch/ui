import { type ComponentProps, Fragment, type ReactNode, type Ref } from "react";
import { Avatar } from "@ui/desktop/avatar";
import { Badge } from "@ui/desktop/badge";
import { cx, focusInner, focusOuter, type IconComponent, layer, layerHover } from "@ui/desktop/lib";
import {
  Sidebar,
  SidebarGroup,
  SidebarItem,
  type SidebarProps,
  SidebarSearch,
  useSidebarCollapsed,
} from "@ui/desktop/sidebar";
import { Tooltip } from "@ui/desktop/tooltip";

/** 侧边栏里的一个去处 */
export type SidebarEntry = {
  key: string;
  label: string;
  icon: IconComponent;
  /** 一共有多少，灰色徽标 */
  count?: number;
  /** 有几条新的，红色徽标 */
  unread?: number;
};

export type SidebarSection = {
  key: string;
  /** 没有标题的第一组是主导航，固定在上面 */
  label?: string;
  /** 组标题右边的按钮，例如“新建项目” */
  action?: ReactNode;
  items?: readonly SidebarEntry[];
  /** 自己的内容，例如文件树、图层，排在 items 后面 */
  content?: ReactNode;
};

export type AppSidebarProps = Pick<
  SidebarProps,
  "label" | "collapsed" | "width" | "id" | "titleBar"
> & {
  groups: readonly SidebarSection[];
  /** 现在在哪一项，写它的 key */
  current?: string;
  onSelect?: (key: string) => void;
  search?: ReactNode;
  /** 收成图标栏时点了搜索图标做什么，例如临时展开 */
  onSearch?: () => void;
  /** 收成图标栏时的搜索图标 */
  searchButton?: Ref<HTMLButtonElement>;
  /** SidebarAccount，套好了它的菜单 */
  account?: ReactNode;
  /** 几个 SidebarAction */
  actions?: ReactNode;
};

/** 应用的侧边栏：把一组组的数据拼成 Sidebar，底部左边是账号，右边是通知和设置 */
export function AppSidebar({
  groups,
  current,
  onSelect,
  search,
  onSearch,
  searchButton,
  account,
  actions,
  ...sidebar
}: AppSidebarProps) {
  const [first, ...rest] = groups;
  const main = first && !first.label ? first : undefined;
  const show = ({ key, label, action, items = [], content }: SidebarSection) => (
    <SidebarGroup key={key} title={label} actions={action}>
      {items.map((item) => (
        <SidebarItem
          key={item.key}
          icon={item.icon}
          selected={item.key === current}
          onClick={() => onSelect?.(item.key)}
          badge={
            <>
              {item.count !== undefined && <Badge tone="neutral" count={item.count} />}
              {item.unread !== undefined && <Badge count={item.unread} />}
            </>
          }
        >
          {item.label}
        </SidebarItem>
      ))}
      {content}
    </SidebarGroup>
  );
  return (
    <Sidebar
      {...sidebar}
      header={
        search && (
          <SidebarSearch onExpand={onSearch} buttonRef={searchButton}>
            {search}
          </SidebarSearch>
        )
      }
      pinned={main && show(main)}
      footer={(account || actions) && <SidebarFooter account={account} actions={actions} />}
    >
      {(main ? rest : groups).map(show)}
    </Sidebar>
  );
}

/** 展开时账号在左边，图标栏里账号在最下面。真的换先后，Tab 走过去的顺序才对；写着 key，开着的菜单不会关掉 */
function SidebarFooter({ account, actions }: Pick<AppSidebarProps, "account" | "actions">) {
  const collapsed = useSidebarCollapsed();
  const parts = [
    <Fragment key="account">{account}</Fragment>,
    <div
      key="actions"
      className={cx("flex shrink-0", collapsed ? "flex-col gap-1" : "ml-auto gap-2 pr-1")}
    >
      {actions}
    </div>,
  ];
  return collapsed ? parts.reverse() : parts;
}

export type SidebarAccountProps = Omit<ComponentProps<"button">, "name" | "children"> & {
  name: string;
  src?: string;
};

/** 底部的头像和姓名，图标栏里只剩头像。直接当 DropdownMenu 的 trigger，点了展开账号菜单 */
export function SidebarAccount({ name, src, className, ...rest }: SidebarAccountProps) {
  const collapsed = useSidebarCollapsed();
  return (
    <Tooltip label={name} placement="right" disabled={!collapsed}>
      <button
        type="button"
        aria-label={`账号，${name}`}
        {...rest}
        className={cx(
          "flex shrink-0 cursor-default items-center text-ui-sm font-ui-medium text-ui-text-primary select-none",
          collapsed
            ? cx("rounded-ui-full", focusOuter)
            : cx("min-h-10 min-w-0 flex-1 gap-2 rounded-ui-md px-2", layer, layerHover, focusInner),
          className,
        )}
      >
        <Avatar name={name} image={src} size={collapsed ? "md" : "sm"} />
        {!collapsed && <span className="truncate">{name}</span>}
      </button>
    </Tooltip>
  );
}

/** 账号菜单最上面的头像、姓名和邮箱 */
export const MenuAccount = ({
  name,
  email,
  src,
}: {
  name: string;
  email: string;
  src?: string;
}) => (
  <div className="flex items-center gap-3 p-2">
    <Avatar name={name} image={src} />
    <span className="flex min-w-0 flex-col">
      <span className="truncate text-ui-sm font-ui-semibold text-ui-text-primary">{name}</span>
      <span className="truncate text-ui-xs text-ui-text-secondary">{email}</span>
    </span>
  </div>
);
