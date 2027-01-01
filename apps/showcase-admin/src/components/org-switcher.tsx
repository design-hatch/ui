import { ChevronsUpDown } from "lucide-react";
import type { ReactNode } from "react";
import { BrandLogo } from "./brand-logo";
import { DropdownMenu, MenuChoices } from "@ui/admin/dropdown-menu";
import { cx, focusInner } from "@ui/admin/lib";
import { useSideMenuCollapsed } from "@ui/admin/side-menu";

export type Org = { id: string; name: string; /** 版本，例如“专业版” */ plan?: string };

export type OrgSwitcherProps = {
  orgs: readonly Org[];
  value: string;
  /** 切换后回到新组织的首页 */
  onValueChange: (id: string) => void;
  /** 组织自己的标志，宽高 32。不传时用品牌标志 */
  logo?: ReactNode;
};

/** 组织切换 OrgSwitcher：放进 SideMenu 的 header，侧栏收起时只留标志。只有一个组织时不能点，也没有箭头 */
export function OrgSwitcher({
  orgs,
  value,
  onValueChange,
  logo = <BrandLogo />,
}: OrgSwitcherProps) {
  const collapsed = useSideMenuCollapsed();
  const org = orgs.find(({ id }) => id === value) ?? orgs[0];
  if (!org) return null;
  const single = orgs.length < 2;
  const box = cx(
    "flex shrink-0 items-center rounded-ui-md text-left",
    collapsed ? "size-10 justify-center" : "h-12 w-full gap-2 px-2",
  );
  const content = (
    <>
      {logo}
      {!collapsed && (
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-ui-md font-ui-semibold text-ui-text-primary">
            {org.name}
          </span>
          {org.plan && (
            <span className="truncate text-ui-xs text-ui-text-secondary">{org.plan}</span>
          )}
        </span>
      )}
      {!collapsed && !single && (
        <ChevronsUpDown size={16} className="shrink-0 text-ui-text-secondary" />
      )}
    </>
  );
  if (single) return <div className={box}>{content}</div>;
  return (
    <DropdownMenu
      side={collapsed ? "right" : "bottom"}
      trigger={
        <button
          type="button"
          aria-label={`切换组织，现在是${org.name}`}
          className={cx(
            box,
            focusInner,
            "transition-colors duration-ui-fast hover:bg-ui-bg-hover data-popup-open:bg-ui-brand-muted",
          )}
        >
          {content}
        </button>
      }
    >
      <MenuChoices
        title="切换组织"
        options={orgs.map(({ id, name }) => ({ value: id, label: name }))}
        value={org.id}
        onValueChange={onValueChange}
      />
    </DropdownMenu>
  );
}
