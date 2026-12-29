import { Clock3, FolderTree, List, LogOut, Tag, Trash2, User } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MenuAccount, MenuDivider, MenuItem } from "@/components/ui/dropdown-menu";
import { OrgSwitcher } from "@/components/ui/org-switcher";
import {
  SideMenu,
  SideMenuDrawer,
  type SideMenuGroup,
  type SideMenuProps,
} from "@/components/ui/side-menu";
import { renderLink } from "../../render-link";
import { MENU } from "../../samples/menu";

const HERE = "/component/side-menu";
/** 混合导航时，侧边只放二级 */
const SECONDARY: readonly SideMenuGroup[] = [
  {
    items: [
      { key: "all", label: "全部内容", icon: List, href: HERE },
      { key: "mine", label: "我创建的", icon: User, href: HERE },
      { key: "review", label: "待审核", icon: Clock3, href: HERE, badge: 12 },
    ],
  },
  {
    label: "管理",
    items: [
      { key: "categories", label: "分类", icon: FolderTree, href: HERE },
      { key: "tags", label: "标签", icon: Tag, href: HERE, disabled: true },
      { key: "trash", label: "回收站", icon: Trash2, href: HERE },
    ],
  },
];

const main = (
  collapsed: boolean,
): Pick<SideMenuProps, "groups" | "current" | "header" | "account"> => ({
  groups: MENU,
  current: "all",
  header: (
    <OrgSwitcher
      orgs={[{ id: "main", name: "组织名称", plan: "专业版" }]}
      value="main"
      onValueChange={() => {}}
      collapsed={collapsed}
    />
  ),
  account: {
    name: "张三",
    role: "管理员",
    menu: (
      <>
        <MenuAccount name="张三" email="zhangsan@example.com" />
        <MenuDivider />
        <MenuItem icon={LogOut}>退出登录</MenuItem>
      </>
    ),
  },
});

export function SideMenuDemo() {
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);
  return (
    <div className="flex h-160 items-start gap-6">
      <div className="h-full overflow-hidden rounded-ui-lg">
        <SideMenu
          {...main(collapsed)}
          collapsed={collapsed}
          onCollapsedChange={setCollapsed}
          renderLink={renderLink}
        />
      </div>
      <div className="h-full overflow-hidden rounded-ui-lg">
        <SideMenu
          title="内容"
          groups={SECONDARY}
          current="all"
          collapsed={collapsed}
          onCollapsedChange={setCollapsed}
          renderLink={renderLink}
        />
      </div>
      <Button variant="outline" onClick={() => setOpen(true)}>
        手机上从左边滑出来
      </Button>
      <SideMenuDrawer {...main(false)} open={open} onOpenChange={setOpen} renderLink={renderLink} />
    </div>
  );
}
