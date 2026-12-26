import { Outlet, useLocation } from "@tanstack/react-router";
import {
  ChartColumn,
  Info,
  LayoutTemplate,
  Navigation,
  Palette,
  Shapes,
  Sun,
  Table2,
  TextCursorInput,
} from "lucide-react";
import { useState } from "react";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { DropdownMenu, MenuChoices } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import type { IconComponent } from "@/components/ui/lib";
import { OrgSwitcher } from "@/components/ui/org-switcher";
import { SideMenu } from "@/components/ui/side-menu";
import { TopActions, TopBar } from "@/components/ui/top-bar";
import { CATEGORIES, type Category, componentsIn } from "./gallery";
import { renderLink } from "./render-link";
import { APPEARANCES, setAppearance, useAppearance } from "./theme";

const ICONS: Record<Category, IconComponent> = {
  基础: Shapes,
  表单: TextCursorInput,
  导航: Navigation,
  表格: Table2,
  展示: Palette,
  图表: ChartColumn,
  反馈: Info,
};

const GROUPS = [
  {
    label: "组件",
    items: CATEGORIES.map((category) => ({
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
    })),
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
  const parent = GROUPS[0]?.items.find(
    (item) => "children" in item && item.children.some(({ key }) => key === path),
  );
  const own =
    parent && "children" in parent ? parent.children.find(({ key }) => key === path) : undefined;
  return (
    <div className="flex h-dvh">
      <SideMenu
        header={
          <OrgSwitcher
            orgs={[{ id: "admin", name: "管理后台组件", plan: "组件和页面" }]}
            value="admin"
            onValueChange={() => {}}
            collapsed={collapsed}
          />
        }
        groups={GROUPS}
        current={path}
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
        renderLink={renderLink}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          end={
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
        <main className="relative min-h-0 flex-1 overflow-y-auto rounded-tl-ui-lg border-t border-l border-ui-border-default bg-ui-bg-surface">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
