import type { ReactNode } from "react";
import { Avatar } from "@ui/admin/avatar";
import { DropdownMenu } from "@ui/admin/dropdown-menu";
import { cx, focusInner } from "@ui/admin/lib";
import { useSideMenuCollapsed } from "@ui/admin/side-menu";

type Props = {
  name: string;
  /** 例如“管理员” */
  role?: string;
  src?: string;
  /** 点头像展开的菜单，内容同 DropdownMenu */
  menu?: ReactNode;
};

/** 侧边菜单最下面的账号 SideAccount，放进 SideMenu 的 footer。侧栏收起时只留头像 */
export function SideAccount({ name, role, src, menu }: Props) {
  const collapsed = useSideMenuCollapsed();
  const content = (
    <>
      <Avatar name={name} image={src} labelled={collapsed && !menu} />
      {!collapsed && (
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-ui-md font-ui-medium text-ui-text-primary">{name}</span>
          {role && <span className="truncate text-ui-xs text-ui-text-secondary">{role}</span>}
        </span>
      )}
    </>
  );
  const box = cx(
    "flex items-center text-left",
    collapsed ? "rounded-ui-full" : "min-w-0 flex-1 gap-2 rounded-ui-md p-2",
  );
  if (!menu) return <div className={box}>{content}</div>;
  return (
    <DropdownMenu
      side={collapsed ? "right" : "top"}
      align={collapsed ? "end" : "start"}
      width="lg"
      trigger={
        <button
          type="button"
          aria-label={`账号，${name}`}
          className={cx(
            box,
            focusInner,
            !collapsed &&
              "transition-colors duration-ui-fast hover:bg-ui-bg-hover data-popup-open:bg-ui-bg-pressed",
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
