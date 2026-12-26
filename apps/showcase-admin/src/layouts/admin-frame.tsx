import { Bell, Building2, CircleQuestionMark, LogOut, Sun, User } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Breadcrumb, type BreadcrumbItem } from "@/components/ui/breadcrumb";
import {
  DropdownMenu,
  MenuAccount,
  MenuChoices,
  MenuDivider,
  MenuItem,
  MenuSub,
} from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import type { RenderLink } from "@/components/ui/nav-link";
import { OrgSwitcher } from "@/components/ui/org-switcher";
import { SearchField } from "@/components/ui/search-field";
import { SideMenu, type SideMenuGroup } from "@/components/ui/side-menu";
import { AvatarButton, TopActions, TopBar } from "@/components/ui/top-bar";
import { APPEARANCES, setAppearance, useAppearance } from "../theme";

const ORGS = [
  { id: "main", name: "组织名称", plan: "专业版" },
  { id: "branch", name: "华东分公司", plan: "标准版" },
];

/** 框架：左边侧边菜单，右边是顶部栏和白板。白板右边和下边贴着屏幕边 */
export function AdminFrame({
  menu,
  current,
  crumbs,
  renderLink,
  children,
}: {
  menu: readonly SideMenuGroup[];
  current: string;
  crumbs: readonly BreadcrumbItem[];
  renderLink: RenderLink;
  children: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [org, setOrg] = useState("main");
  const [search, setSearch] = useState("");
  return (
    <div className="flex h-dvh">
      <SideMenu
        groups={menu}
        current={current}
        header={
          <OrgSwitcher orgs={ORGS} value={org} onValueChange={setOrg} collapsed={collapsed} />
        }
        account={{ name: "张三", role: "管理员" }}
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
        renderLink={renderLink}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          end={
            <>
              <SearchField
                placeholder="搜索或跳转"
                value={search}
                onValueChange={setSearch}
                shortcut="mod+k"
                className="w-60"
              />
              <TopActions>
                <IconButton icon={CircleQuestionMark} label="帮助" tooltip="bottom" />
                <IconButton icon={Bell} label="通知" tooltip="bottom" dot />
                <DropdownMenu align="end" width="lg" trigger={<AvatarButton name="张三" />}>
                  <AccountMenu />
                </DropdownMenu>
              </TopActions>
            </>
          }
        >
          <Breadcrumb items={crumbs} renderLink={renderLink} />
        </TopBar>
        <main className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-tl-ui-lg border-t border-l border-ui-border-default bg-ui-bg-surface">
          {children}
        </main>
      </div>
    </div>
  );
}

function AccountMenu() {
  const appearance = useAppearance();
  return (
    <>
      <MenuAccount name="张三" email="zhangsan@example.com" />
      <MenuDivider />
      <MenuItem icon={User}>个人设置</MenuItem>
      <MenuItem icon={Building2}>切换组织</MenuItem>
      <MenuSub
        icon={Sun}
        label="外观"
        detail={APPEARANCES.find(({ value }) => value === appearance)?.label}
      >
        <MenuChoices options={APPEARANCES} value={appearance} onValueChange={setAppearance} />
      </MenuSub>
      <MenuDivider />
      <MenuItem icon={LogOut}>退出登录</MenuItem>
    </>
  );
}
