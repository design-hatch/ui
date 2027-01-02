import { Outlet, useLocation } from "@tanstack/react-router";
import {
  ChartColumn,
  Columns3,
  Grid3x3,
  Info,
  Kanban,
  LayoutTemplate,
  Menu,
  MessageSquare,
  Navigation,
  Palette,
  Shapes,
  Stamp,
  Sun,
  Table2,
  TextCursorInput,
  Upload,
  Users,
} from "lucide-react";
import { useState } from "react";
import { Breadcrumb } from "@ui/admin/breadcrumb";
import { DropdownMenu, MenuChoices } from "@ui/admin/dropdown-menu";
import { IconButton } from "@ui/admin/icon-button";
import type { IconComponent } from "@ui/admin/lib";
import { SideMenu, SideMenuDrawer } from "@ui/admin/side-menu";
import { TopActions, TopBar } from "@ui/admin/top-bar";
import { OrgSwitcher } from "./components/org-switcher";
import { CATEGORIES, type Category, componentsIn, MATRIX_GROUP, PRODUCT_GROUPS } from "./gallery";
import { APPEARANCES, setAppearance, useAppearance } from "./theme";

const ICONS: Record<
  Category | typeof MATRIX_GROUP | (typeof PRODUCT_GROUPS)[number],
  IconComponent
> = {
  基础: Shapes,
  表单: TextCursorInput,
  导航: Navigation,
  表格: Table2,
  展示: Palette,
  图表: ChartColumn,
  反馈: Info,
  矩阵: Grid3x3,
  标志: Stamp,
  组织和人: Users,
  上传和导入: Upload,
  卡片和看板: Kanban,
  记录和消息: MessageSquare,
  视图和列: Columns3,
};

/** 菜单里的一类：第一项排在一页看，下面逐个看 */
const folder = (category: keyof typeof ICONS) => ({
  key: category,
  label: category,
  icon: ICONS[category],
  children: [
    { key: `/category/${category}`, href: `/category/${category}`, label: "排在一页看" },
    ...componentsIn(category).map(({ name, title }) => ({
      key: `/component/${name}`,
      href: `/component/${name}`,
      label: title,
    })),
  ],
});

const COMPONENTS = CATEGORIES.map(folder);
const COMBOS = [folder(MATRIX_GROUP), ...PRODUCT_GROUPS.map(folder)];
const FOLDERS = [...COMPONENTS, ...COMBOS];

const GROUPS = [
  {
    label: "组件",
    items: COMPONENTS,
  },
  {
    label: "组合",
    items: COMBOS,
  },
  {
    label: "页面",
    items: [{ key: "/layouts", href: "/layouts", label: "页面", icon: LayoutTemplate }],
  },
];

/** 展示应用自己的外壳，用的就是这套组件 */
export function Shell() {
  const path = decodeURIComponent(useLocation({ select: ({ pathname }) => pathname }));
  const appearance = useAppearance();
  const [collapsed, setCollapsed] = useState(false);
  const [opened, setOpened] = useState(false);
  const parent = FOLDERS.find(({ children }) => children.some(({ key }) => key === path));
  const own = parent?.children.find(({ key }) => key === path);
  const menu = {
    header: (
      <OrgSwitcher
        orgs={[{ id: "admin", name: "管理后台组件", plan: "组件和页面" }]}
        value="admin"
        onValueChange={() => {}}
      />
    ),
    groups: GROUPS,
    current: path,
  };
  return (
    <div className="flex h-dvh">
      <SideMenu
        {...menu}
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
        className="max-md:hidden"
      />
      {/* 手机上从左边滑出来 */}
      <SideMenuDrawer {...menu} open={opened} onOpenChange={setOpened} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          leading={
            <IconButton
              icon={Menu}
              label="打开菜单"
              className="md:hidden"
              onClick={() => setOpened(true)}
            />
          }
          trailing={
            <TopActions>
              <DropdownMenu
                align="end"
                trigger={<IconButton icon={Sun} label="外观" tooltip="bottom" />}
              >
                <MenuChoices
                  options={APPEARANCES}
                  value={appearance}
                  onValueChange={setAppearance}
                />
              </DropdownMenu>
            </TopActions>
          }
        >
          <Breadcrumb
            items={
              parent && own ? [{ label: parent.label }, { label: own.label }] : [{ label: "页面" }]
            }
          />
        </TopBar>
        <main className="relative min-h-0 flex-1 overflow-y-auto rounded-tl-ui-lg border-t border-l border-ui-border-default bg-ui-bg-surface ground-ui-surface">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
