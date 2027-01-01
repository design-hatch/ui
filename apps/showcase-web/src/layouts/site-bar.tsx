import { Menu, Search } from "lucide-react";
import { BrandLogo } from "../components/brand-logo";
import { Button } from "@ui/web/button";
import { Drawer, DrawerGroup, DrawerItem, DrawerMenu } from "@ui/web/drawer";
import { IconButton } from "@ui/web/icon-button";
import { cx, focusRing } from "@ui/web/lib";
import { MegaMenu, type MegaMenuContent } from "@ui/web/mega-menu";
import { NavLink } from "@ui/web/nav-link";
import { HeaderNav, HeaderNavItem, SiteHeader, type SiteHeaderProps } from "@ui/web/site-header";

/** 一级入口：直接跳转的写 href，有下一级的写 menu */
export type NavEntry = {
  label: string;
  /** 正在看的页面，或者它下面的某一页 */
  current?: boolean;
} & ({ href: string; menu?: undefined } | { menu: MegaMenuContent; href?: undefined });

/** 顶部导航和抽屉底部的行动，两边是同一句文案 */
export type NavAction = { label: string; href: string };

export type SiteBarProps = Pick<SiteHeaderProps, "tone"> & {
  brand: string;
  entries: readonly NavEntry[];
  /** 主要的行动，和首屏的主要按钮是同一句 */
  primary?: NavAction;
  /** 登录这类次要的行动，手机上收进抽屉 */
  secondary?: NavAction;
  /** 搜索页的地址，只在桌面显示 */
  searchHref?: string;
  /** 一开始展开哪个菜单、打开抽屉，只用来看样子 */
  defaultOpen?: string;
  defaultDrawerOpen?: boolean;
};

/** 官网的顶部导航：入口写成数据，桌面上横着排，窄了收进抽屉，两边是同一份 */
export const SiteBar = ({
  brand,
  entries,
  primary,
  secondary,
  searchHref,
  tone,
  defaultOpen,
  defaultDrawerOpen,
}: SiteBarProps) => {
  const logo = (
    <NavLink href="/" className={cx("rounded-ui-md", focusRing)}>
      <BrandLogo name={brand} />
    </NavLink>
  );
  return (
    <SiteHeader
      tone={tone}
      leading={logo}
      trailing={
        <>
          {searchHref !== undefined && (
            <IconButton
              href={searchHref}
              icon={<Search />}
              label="搜索"
              tooltip="bottom"
              className="max-ui-desktop:hidden"
            />
          )}
          {secondary && (
            <Button
              href={secondary.href}
              variant="ghost"
              size="md"
              className="max-ui-tablet:hidden"
            >
              {secondary.label}
            </Button>
          )}
          {primary && (
            <Button href={primary.href} size="md">
              {primary.label}
            </Button>
          )}
          <Drawer
            narrowOnly
            defaultOpen={defaultDrawerOpen}
            trigger={
              <IconButton
                icon={<Menu />}
                label="打开菜单"
                tooltip={false}
                className="ui-desktop:hidden"
              />
            }
            header={logo}
            footer={
              (primary || secondary) && (
                <>
                  {primary && <Button href={primary.href}>{primary.label}</Button>}
                  {secondary && (
                    <Button href={secondary.href} variant="secondary">
                      {secondary.label}
                    </Button>
                  )}
                </>
              )
            }
          >
            <DrawerMenu
              defaultExpanded={entries.find(({ menu, current }) => menu && current)?.label}
            >
              {entries.map(({ label, current, href, menu }) =>
                menu ? (
                  <DrawerGroup key={label} label={label}>
                    {menu.groups
                      .flatMap(({ links }) => links)
                      .map((link) => (
                        <DrawerItem
                          key={link.href}
                          href={link.href}
                          external={link.external}
                          current={link.current}
                        >
                          {link.label}
                        </DrawerItem>
                      ))}
                  </DrawerGroup>
                ) : (
                  <DrawerItem key={label} href={href} current={current}>
                    {label}
                  </DrawerItem>
                ),
              )}
            </DrawerMenu>
          </Drawer>
        </>
      }
    >
      <HeaderNav defaultOpen={defaultOpen}>
        {entries.map(({ label, current, href, menu }) =>
          menu ? (
            <HeaderNavItem
              key={label}
              label={label}
              current={current}
              menu={<MegaMenu content={menu} />}
              // 只有一组、没有推荐的是单列，跟着这一项；分栏的和页面内容一样宽
              menuAlign={menu.groups.length === 1 && !menu.feature ? "item" : "page"}
            />
          ) : (
            <HeaderNavItem key={label} label={label} current={current} href={href} />
          ),
        )}
      </HeaderNav>
    </SiteHeader>
  );
};
