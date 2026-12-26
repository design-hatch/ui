import { Building2, CircleQuestionMark, LogOut, Sun, User } from "lucide-react";
import { type ReactNode, useRef, useState } from "react";
import { Breadcrumb, type BreadcrumbItem } from "@/components/ui/breadcrumb";
import { type CommandItem, CommandPalette } from "@/components/ui/command-palette";
import {
  DropdownMenu,
  MenuAccount,
  MenuChoices,
  MenuDivider,
  MenuItem,
  MenuSub,
} from "@/components/ui/dropdown-menu";
import { useFocusKeep } from "@/components/ui/focus-return";
import { IconButton } from "@/components/ui/icon-button";
import { cx } from "@/components/ui/lib";
import type { RenderLink } from "@/components/ui/nav-link";
import { type Org, OrgSwitcher } from "@/components/ui/org-switcher";
import { SearchButton } from "@/components/ui/search-field";
import { SideMenu, type SideMenuGroup } from "@/components/ui/side-menu";
import { toast } from "@/components/ui/toast";
import {
  AvatarButton,
  TopActions,
  TopBar,
  TopBrand,
  TopMenu,
  type TopMenuItem,
} from "@/components/ui/top-bar";
import { APPEARANCES, setAppearance, useAppearance } from "../theme";

export type AdminFrameProps = {
  /** 侧边菜单。传了 top 时，这里只放当前模块的二级 */
  menu?: readonly SideMenuGroup[];
  /** 现在在 menu 的哪一项，值是 key */
  current?: string;
  /** 一级菜单放在顶部时传 */
  top?: { items: readonly TopMenuItem[]; current: string };
  /** 现在在哪里，写在顶部栏左边。传了 top 时那里是一级菜单，不显示 */
  crumbs?: readonly BreadcrumbItem[];
  /** 登录的人加入的组织 */
  orgs: readonly Org[];
  /** 现在在哪个组织，值是 id */
  org: string;
  /** 在侧栏顶部换了组织。内容跟着换、要不要回首页由外面定 */
  onOrgChange: (id: string) => void;
  account: { name: string; role: string; email: string };
  /** 打开时侧栏就是收起的 */
  defaultCollapsed?: boolean;
  /** 收起或展开了。要记住的话在这里存，下次从 defaultCollapsed 传回来 */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** 铃铛和点开的消息 */
  bell: ReactNode;
  /** 账号菜单里的“个人设置” */
  onProfile: () => void;
  /** 账号菜单里的“切换组织” */
  onSwitchOrg: () => void;
  onSignOut: () => void;
  renderLink: RenderLink;
  children: ReactNode;
};

/**
 * 框架：菜单、顶部栏和白板。用哪种导航看传了什么：
 * 只传 menu 是侧边导航；只传 top 是顶部导航，二级由页面放标签页；两个都传是混合导航
 */
export function AdminFrame({
  menu,
  current,
  top,
  crumbs = [],
  orgs,
  org,
  onOrgChange,
  account,
  defaultCollapsed = false,
  onCollapsedChange,
  bell,
  onProfile,
  onSwitchOrg,
  onSignOut,
  renderLink,
  children,
}: AdminFrameProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [searching, setSearching] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  // 换成没有侧栏的导航时，焦点原来在侧栏里的，放到顶部菜单的当前项上
  const focus = useFocusKeep(frame, () =>
    frame.current?.querySelector<HTMLElement>("nav a[aria-current=page]"),
  );
  const accountMenu = (
    <AccountMenu
      {...account}
      onProfile={onProfile}
      onSwitchOrg={onSwitchOrg}
      onSignOut={onSignOut}
    />
  );

  const side = menu && (
    <div key="side" className={cx("min-h-0", !top && "row-span-2")}>
      <SideMenu
        groups={menu}
        current={current}
        {...(top
          ? { title: top.items.find(({ key }) => key === top.current)?.label ?? "" }
          : {
              header: (
                <OrgSwitcher
                  orgs={orgs}
                  value={org}
                  onValueChange={onOrgChange}
                  collapsed={collapsed}
                />
              ),
              account: { ...account, menu: accountMenu },
            })}
        collapsed={collapsed}
        onCollapsedChange={(next) => {
          setCollapsed(next);
          onCollapsedChange?.(next);
        }}
        renderLink={renderLink}
      />
    </div>
  );
  const bar = (
    <div key="bar" className={cx("min-w-0", top && "col-span-2")}>
      <TopBar
        end={
          <>
            <SearchButton
              placeholder="搜索或跳转"
              shortcut="mod+k"
              onClick={() => setSearching(true)}
              className="w-60"
            />
            <TopActions>
              <IconButton
                icon={CircleQuestionMark}
                label="帮助"
                tooltip="bottom"
                onClick={notYet}
              />
              {bell}
              <DropdownMenu align="end" width="lg" trigger={<AvatarButton name={account.name} />}>
                {accountMenu}
              </DropdownMenu>
            </TopActions>
          </>
        }
      >
        {top ? (
          <>
            <TopBrand name={orgs.find(({ id }) => id === org)?.name ?? ""} />
            <TopMenu {...top} renderLink={renderLink} />
          </>
        ) : (
          <Breadcrumb items={crumbs} renderLink={renderLink} />
        )}
      </TopBar>
    </div>
  );
  return (
    <div
      ref={frame}
      {...focus}
      className="grid h-dvh grid-cols-[auto_minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)]"
    >
      {/* 先后顺序就是 Tab 的顺序。都带 key，换导航方式时页面不会重新来过 */}
      {top ? [bar, side] : [side, bar]}
      <main
        key="page"
        className={cx(
          "relative flex min-h-0 min-w-0 flex-col overflow-hidden border-t border-ui-border-default bg-ui-bg-surface",
          // 没有侧栏时左右通到屏幕边，只留上边的线
          menu ? "rounded-tl-ui-lg border-l" : "col-span-2",
        )}
      >
        {children}
      </main>
      <CommandPalette
        open={searching}
        onOpenChange={(next) => {
          // 开着别的对话框、抽屉时先不打开，免得盖在没填完的内容上
          if (!next || !frame.current?.closest("[aria-hidden=true]")) setSearching(next);
        }}
        shortcut="mod+k"
        placeholder="搜索页面"
        groups={[{ label: "页面", items: pages(menu, top?.items) }]}
        renderLink={renderLink}
      />
    </div>
  );
}

const notYet = () => toast.text("这里还没做");

/** 命令面板里能跳去的，就是菜单里的那几页 */
const pages = (
  menu: readonly SideMenuGroup[] = [],
  top: readonly TopMenuItem[] = [],
): readonly CommandItem[] => [
  ...top
    .filter(({ disabled }) => !disabled)
    // 顶部的和侧边的可能用了同一个 key
    .map(({ key, label, icon, href }) => ({ value: `top:${key}`, label, icon, href })),
  ...menu
    .flatMap(({ items }) => items)
    .filter(({ disabled }) => !disabled)
    .flatMap((item) =>
      item.children
        ? item.children
            .filter(({ disabled }) => !disabled)
            .map(({ key, label, href }) => ({
              value: key,
              label,
              description: item.label,
              icon: item.icon,
              href,
            }))
        : { value: item.key, label: item.label, icon: item.icon, href: item.href },
    ),
];

function AccountMenu({
  name,
  email,
  onProfile,
  onSwitchOrg,
  onSignOut,
}: {
  name: string;
  email: string;
  onProfile: () => void;
  onSwitchOrg: () => void;
  onSignOut: () => void;
}) {
  const appearance = useAppearance();
  return (
    <>
      <MenuAccount name={name} email={email} />
      <MenuDivider />
      <MenuItem icon={User} onSelect={onProfile}>
        个人设置
      </MenuItem>
      <MenuItem icon={Building2} onSelect={onSwitchOrg}>
        切换组织
      </MenuItem>
      <MenuSub
        icon={Sun}
        label="外观"
        detail={APPEARANCES.find(({ value }) => value === appearance)?.label}
      >
        <MenuChoices options={APPEARANCES} value={appearance} onValueChange={setAppearance} />
      </MenuSub>
      <MenuDivider />
      <MenuItem icon={LogOut} onSelect={onSignOut}>
        退出登录
      </MenuItem>
    </>
  );
}
