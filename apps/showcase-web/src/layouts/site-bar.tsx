import { Menu, Search } from "lucide-react";
import type { ReactNode } from "react";
import { BrandLogo } from "../components/brand-logo";
import { Button } from "@ui/web/button";
import { Card, CardTitle } from "@ui/web/card";
import { Drawer, DrawerGroup, DrawerItem, DrawerMenu } from "@ui/web/drawer";
import { FeatureIcon } from "@ui/web/feature-icon";
import { IconButton } from "@ui/web/icon-button";
import { cx, focusRing } from "@ui/web/lib";
import { CardMore } from "@ui/web/link";
import { MegaMenu, MegaMenuGroup, MegaMenuLink } from "@ui/web/mega-menu";
import { NavLink } from "@ui/web/nav-link";
import { HeaderNav, HeaderNavItem, SiteHeader, type SiteHeaderProps } from "@ui/web/site-header";

/** 菜单里的一条 */
type MenuLink = {
  label: string;
  /** 一句话说明，移动端菜单里不显示 */
  description?: string;
  href: string;
  icon?: ReactNode;
  current?: boolean;
  external?: boolean;
};

/** 一个一级入口下面的菜单。只有一组、没有推荐时是一列，其余分栏 */
export type NavMenu = {
  groups: readonly { title?: string; links: readonly MenuLink[] }[];
  /** 右边的推荐，整块能点 */
  feature?: { image: ReactNode; title: string; description: string; href: string };
};

/** 一级入口：直接跳转的写 href，有下一级的写 menu */
export type NavEntry = {
  label: string;
  /** 正在看的页面，或者它下面的某一页 */
  current?: boolean;
} & ({ href: string; menu?: undefined } | { menu: NavMenu; href?: undefined });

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
              menu={<NavPanel {...menu} />}
            />
          ) : (
            <HeaderNavItem key={label} label={label} current={current} href={href} />
          ),
        )}
      </HeaderNav>
    </SiteHeader>
  );
};

const NavPanel = ({ groups, feature }: NavMenu) => (
  <MegaMenu variant={groups.length === 1 && !feature ? "list" : "columns"}>
    {groups.map(({ title, links }, index) => (
      <MegaMenuGroup key={title ?? index} title={title}>
        {links.map(({ label, description, icon, ...link }) => (
          <MegaMenuLink
            key={link.href}
            {...link}
            leading={icon && <FeatureIcon icon={icon} size="sm" />}
          >
            {label}
            {description && (
              <span className="text-ui-md font-ui-regular text-ui-text-secondary">
                {description}
              </span>
            )}
          </MegaMenuLink>
        ))}
      </MegaMenuGroup>
    ))}
    {feature && (
      <Card
        href={feature.href}
        header={feature.image}
        className="ml-2 w-80 shrink-0 rounded-ui-2xl ground-ui-page bg-ui-bg-page shadow-none"
        classNames={{
          header: "m-4 mb-0 h-32 rounded-ui-lg *:size-full *:object-cover",
          content: "p-4",
        }}
      >
        <div className="flex flex-col gap-0.5">
          <CardTitle className="text-ui-lg font-ui-semibold">{feature.title}</CardTitle>
          <p className="text-ui-md text-ui-text-secondary">{feature.description}</p>
        </div>
        <CardMore>了解更多</CardMore>
      </Card>
    )}
  </MegaMenu>
);
