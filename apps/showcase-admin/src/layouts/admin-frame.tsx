import {
  ArrowLeft,
  Bell,
  Building2,
  CircleQuestionMark,
  LogOut,
  Menu,
  Search,
  Sun,
  User,
} from "lucide-react";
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
import { cx, focusInner, layer, layerHover } from "@/components/ui/lib";
import { NavLink, type RenderLink } from "@/components/ui/nav-link";
import { type Org, OrgSwitcher } from "@/components/ui/org-switcher";
import { TitleInBar } from "@/components/ui/page-header";
import { SearchButton } from "@/components/ui/search-field";
import { SideMenu, SideMenuDrawer, type SideMenuGroup } from "@/components/ui/side-menu";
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
import { useScreen } from "./use-screen";

export type AdminFrameProps = {
  /** 侧边菜单。传了 top 时，这里只放当前模块的二级 */
  menu?: readonly SideMenuGroup[];
  /** 现在在 menu 的哪一项，值是 key */
  current?: string;
  /** 一级菜单放在顶部时传 */
  top?: { items: readonly TopMenuItem[]; current: string };
  /** 现在在哪里，写在顶部栏左边。传了 top 时那里是一级菜单，不显示 */
  crumbs?: readonly BreadcrumbItem[];
  /** 手机上从左边滑出来的菜单，哪种导航都收在这一处。不传就是 menu */
  phoneMenu?: readonly SideMenuGroup[];
  /** 手机顶部栏里的标题。不传就是面包屑的最后一级；详情的名称写在页面里，这里写它在哪一页下面 */
  title?: string;
  /** 手机上返回到哪里，传了以后左上角是返回，不是打开菜单。不传就是面包屑里上一级的地址 */
  back?: string;
  /** 登录的人加入的组织 */
  orgs: readonly Org[];
  /** 现在在哪个组织，值是 id */
  org: string;
  /** 在侧栏顶部换了组织。内容跟着换、要不要回首页由外面定 */
  onOrgChange: (id: string) => void;
  account: { name: string; role: string; email: string };
  /** 打开时侧栏是不是收起的。不传时电脑上展开、平板上收起；人点过以后，窗口怎么变都照他选的 */
  defaultCollapsed?: boolean;
  /** 收起或展开了。要记住的话在这里存，下次从 defaultCollapsed 传回来 */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** 手机上打开时菜单就开着 */
  defaultMenuOpen?: boolean;
  /** 铃铛和点开的消息 */
  bell: ReactNode;
  /** 手机上没有铃铛，改从账号菜单里的“消息”进去 */
  onMessages: () => void;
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
 * 只传 menu 是侧边导航；只传 top 是顶部导航，二级由页面放标签页；两个都传是混合导航。
 * 手机上都一样：菜单收进抽屉，顶部栏只留标题、搜索和头像
 */
export function AdminFrame({
  menu,
  current,
  top,
  crumbs = [],
  phoneMenu = menu ?? [],
  title = crumbs.at(-1)?.label ?? "",
  back = crumbs.slice(0, -1).findLast(({ href }) => href)?.href,
  orgs,
  org,
  onOrgChange,
  account,
  defaultCollapsed,
  onCollapsedChange,
  defaultMenuOpen = false,
  bell,
  onMessages,
  onProfile,
  onSwitchOrg,
  onSignOut,
  renderLink,
  children,
}: AdminFrameProps) {
  const screen = useScreen();
  const phone = screen === "phone";
  /** 顶部排着一级菜单，平板上搜索框让给它，只留一个按钮 */
  const tight = screen === "tablet" && top !== undefined;
  const [chosen, setChosen] = useState(defaultCollapsed);
  const collapsed = chosen ?? screen === "tablet";
  const [searching, setSearching] = useState(false);
  const [menuOpen, setMenuOpen] = useState(defaultMenuOpen);
  // 开着菜单把窗口拉宽，侧栏已经在旁边了；再拉窄时也不自己弹出来
  if (menuOpen && !phone) setMenuOpen(false);

  const frame = useRef<HTMLDivElement>(null);
  // 换了导航方式，或者窗口变宽变窄时，焦点原来在菜单、顶部栏里的，放到新的当前项或者左上角的按钮上
  const land = () =>
    frame.current?.querySelector<HTMLElement>("nav a[aria-current=page]") ??
    frame.current?.querySelector<HTMLElement>("header :is(a, button)");
  const focus = useFocusKeep(frame, land);
  /** 账号菜单在顶部栏和侧栏里各有一个。after 是选了要去别处的一项以后做什么 */
  const accountMenu = (after?: () => void) => {
    const then = (action: () => void) => () => {
      after?.();
      action();
    };
    return (
      <AccountMenu
        {...account}
        onMessages={phone ? then(onMessages) : undefined}
        onProfile={then(onProfile)}
        onSwitchOrg={then(onSwitchOrg)}
        onSignOut={then(onSignOut)}
      />
    );
  };

  const side = menu && !phone && (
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
              account: { ...account, menu: accountMenu() },
            })}
        collapsed={collapsed}
        onCollapsedChange={(next) => {
          setChosen(next);
          onCollapsedChange?.(next);
        }}
        renderLink={renderLink}
      />
    </div>
  );
  const bar = !phone && (
    <div key="bar" className={cx("min-w-0", top && "col-span-2")}>
      <TopBar
        end={
          <>
            {!tight && (
              <SearchButton
                placeholder="搜索或跳转"
                shortcut="mod+k"
                onClick={() => setSearching(true)}
                className="w-60"
              />
            )}
            <TopActions>
              {tight && (
                <IconButton
                  icon={Search}
                  label="搜索或跳转"
                  tooltip="bottom"
                  onClick={() => setSearching(true)}
                />
              )}
              <IconButton
                icon={CircleQuestionMark}
                label="帮助"
                tooltip="bottom"
                onClick={notYet}
              />
              {bell}
              <DropdownMenu align="end" width="lg" trigger={<AvatarButton name={account.name} />}>
                {accountMenu()}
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
  const phoneBar = phone && (
    <div key="phone-bar" className="col-span-2 min-w-0">
      <TopBar
        narrow
        end={
          <div className="flex shrink-0">
            <IconButton
              icon={Search}
              label="搜索或跳转"
              tooltip={false}
              onClick={() => setSearching(true)}
            />
            <DropdownMenu align="end" width="lg" trigger={<AvatarButton name={account.name} />}>
              {accountMenu()}
            </DropdownMenu>
          </div>
        }
      >
        {back === undefined ? (
          <IconButton
            icon={Menu}
            label="打开菜单"
            tooltip={false}
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          />
        ) : (
          <NavLink
            href={back}
            renderLink={renderLink}
            aria-label="返回"
            className={cx(
              "relative flex size-8 shrink-0 items-center justify-center rounded-ui-md text-ui-text-secondary",
              layer,
              layerHover,
              focusInner,
            )}
          >
            <ArrowLeft size={16} />
          </NavLink>
        )}
        <p className="min-w-0 truncate text-ui-lg font-semibold text-ui-text-primary">{title}</p>
      </TopBar>
    </div>
  );
  return (
    <div
      ref={frame}
      {...focus}
      // 刘海、横过来的手机两边让出来；底部的横条由页面自己让，内容能滚到它下面
      className="grid h-dvh grid-cols-[auto_minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)]"
    >
      {/* 先后顺序就是 Tab 的顺序。都带 key，换导航方式、窗口变宽变窄时页面不会重新来过 */}
      {top ? [bar, side, phoneBar] : [side, bar, phoneBar]}
      <main
        key="page"
        className={cx(
          "relative flex min-h-0 min-w-0 flex-col overflow-hidden border-t border-ui-border-default bg-ui-bg-surface",
          // 没有侧栏时左右通到屏幕边，只留上边的线
          side ? "rounded-tl-ui-lg border-l" : "col-span-2",
        )}
      >
        <TitleInBar value={phone ? title : undefined}>{children}</TitleInBar>
      </main>
      <SideMenuDrawer
        open={menuOpen}
        onOpenChange={setMenuOpen}
        focusAfterClose={() => (phone ? undefined : land())}
        groups={phoneMenu}
        current={current}
        header={<OrgSwitcher orgs={orgs} value={org} onValueChange={onOrgChange} />}
        account={{ ...account, menu: accountMenu(() => setMenuOpen(false)) }}
        renderLink={renderLink}
      />
      <CommandPalette
        open={searching}
        onOpenChange={(next) => {
          // 开着别的对话框、抽屉时先不打开，免得盖在没填完的内容上
          if (!next || !frame.current?.closest("[aria-hidden=true]")) setSearching(next);
        }}
        shortcut="mod+k"
        placeholder="搜索页面"
        groups={[
          { label: "页面", items: pages(phone ? phoneMenu : menu, phone ? [] : top?.items) },
        ]}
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
  onMessages,
  onProfile,
  onSwitchOrg,
  onSignOut,
}: {
  name: string;
  email: string;
  /** 手机上才传：顶部栏放不下的消息和帮助也收在这里 */
  onMessages?: (() => void) | undefined;
  onProfile: () => void;
  onSwitchOrg: () => void;
  onSignOut: () => void;
}) {
  const appearance = useAppearance();
  return (
    <>
      <MenuAccount name={name} email={email} />
      <MenuDivider />
      {onMessages && (
        <>
          <MenuItem icon={Bell} onSelect={onMessages}>
            消息
          </MenuItem>
          <MenuItem icon={CircleQuestionMark} onSelect={notYet}>
            帮助
          </MenuItem>
          <MenuDivider />
        </>
      )}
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
