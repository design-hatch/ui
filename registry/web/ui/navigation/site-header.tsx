"use client";

import { NavigationMenu } from "@base-ui/react/navigation-menu";
import { ChevronDown, Menu, Search } from "lucide-react";
import { useRef, useState, useSyncExternalStore } from "react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Button, buttonClass } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { cx, focusInner, focusRing, pageWidth } from "@/components/ui/lib";
import { isSingleColumn, MegaMenu } from "@/components/ui/mega-menu";
import { MobileMenu, type NavAction, type NavEntry } from "@/components/ui/mobile-menu";
import { NavLink } from "@/components/ui/nav-link";
import { megaMenuMotion } from "@/components/ui/parts/transitions";

export type { NavAction, NavEntry };

export type SiteHeaderProps = {
  /** 品牌名。换商标改 brand-logo.tsx */
  brand: string;
  homeHref?: string;
  /** 一级入口，五个左右 */
  entries: readonly NavEntry[];
  /** 主要的行动，和首屏的主要按钮是同一句 */
  primary?: NavAction;
  /** 登录这类次要的行动，手机上收进菜单 */
  secondary?: NavAction;
  /** 搜索页的地址，只在桌面显示 */
  searchHref?: string;
  /**
   * page 在最顶部时透明，往下滚变成白底。solid 一直白底，用在文章、文档这类阅读的页面。
   * media 用在首屏铺满深色画面时：导航盖在画面上，下面第一块内容会顶到页面最上边
   */
  tone?: "page" | "solid" | "media";
  /** 一开始展开哪个菜单，写入口的名称。只用来看样子 */
  defaultOpen?: string;
  /** 一开始就打开移动端菜单，只用来看样子 */
  defaultMobileOpen?: boolean;
};

/** 顶部导航 SiteHeader：固定在页面上边。1200 宽以上横着排，窄了收进菜单 */
export function SiteHeader({
  brand,
  homeHref = "/",
  entries,
  primary,
  secondary,
  searchHref,
  tone = "page",
  defaultOpen,
  defaultMobileOpen = false,
}: SiteHeaderProps) {
  const scrolled = useScrolled();
  const box = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState<string | null>(defaultOpen ?? null);
  // 收起时动画还没放完，位置要按刚才那个菜单算，不然会跳一下
  const [placed, setPlaced] = useState(defaultOpen);
  const [mobileOpen, setMobileOpen] = useState(defaultMobileOpen);
  const hoveredAt = useRef(Number.NEGATIVE_INFINITY);

  const raised = tone === "solid" || scrolled || value !== null;
  const media = tone === "media" && !raised;
  const placedMenu = entries.find(({ label }) => label === placed)?.menu;
  const single = placedMenu !== undefined && isSingleColumn(placedMenu);

  return (
    <header
      className={cx(
        "sticky top-0 z-40 transition-[background-color,box-shadow] duration-ui-normal ease-ui-standard",
        raised ? "bg-ui-bg-raised shadow-ui-sm forced-colors:outline" : "shadow-none",
        // 压在深色画面上，悬停的颜色按深色主题取。高对比度下字换成系统的颜色，要垫上底才看得清
        media && "dark forced-colors:bg-[Canvas]",
        tone === "media" && "-mb-14 ui-tablet:-mb-18",
      )}
    >
      <div
        ref={box}
        className={cx(pageWidth, "flex h-14 items-center gap-4 ui-tablet:h-18 ui-desktop:gap-8")}
      >
        <NavLink href={homeHref} className={cx("rounded-ui-md", focusRing)}>
          <BrandLogo name={brand} inverse={media} />
        </NavLink>
        <NavigationMenu.Root
          aria-label="主导航"
          delay={100}
          closeDelay={200}
          value={value}
          onValueChange={(next: string | null, details) => {
            // 鼠标移过来已经换成这个菜单，紧接着的点击是想打开它，不当成再点一次收起。
            // Base UI 只在第一次打开时这样处理，从别的菜单换过来时没有
            const time = details.event.timeStamp;
            if (details.reason === "trigger-hover") hoveredAt.current = time;
            if (
              next === null &&
              details.reason === "trigger-press" &&
              time - hoveredAt.current < 500
            ) {
              details.cancel();
              return;
            }
            setValue(next);
            if (next !== null) setPlaced(next);
          }}
          className="hidden ui-desktop:block"
        >
          <NavigationMenu.List className="flex">
            {entries.map((entry) => (
              <NavigationMenu.Item
                key={entry.label}
                value={entry.label}
                // 用键盘走到别的入口时，收起刚才打开的那个。鼠标点击也会带来焦点，那时由点击决定开还是关
                onFocus={({ target }) => {
                  if (value !== null && value !== entry.label && target.matches(":focus-visible"))
                    setValue(null);
                }}
              >
                {entry.menu ? (
                  <>
                    <NavigationMenu.Trigger className={navItem(entry.current, media)}>
                      {entry.label}
                      <ChevronDown
                        size={16}
                        className="shrink-0 group-data-popup-open/nav:rotate-180"
                      />
                    </NavigationMenu.Trigger>
                    {/* 收起时也留在页面里，搜索引擎才读得到这些链接 */}
                    <NavigationMenu.Content keepMounted>
                      <MegaMenu content={entry.menu} />
                    </NavigationMenu.Content>
                  </>
                ) : (
                  <NavigationMenu.Link
                    active={entry.current}
                    render={<NavLink href={entry.href} />}
                    className={navItem(entry.current, media)}
                  >
                    {entry.label}
                  </NavigationMenu.Link>
                )}
              </NavigationMenu.Item>
            ))}
          </NavigationMenu.List>
          <NavigationMenu.Portal>
            <NavigationMenu.Positioner
              // 分栏的和页面内容对齐，单列的跟着导航项。导航高 72，导航项高 40，单列的要多让开 16
              anchor={single ? undefined : box}
              align={single ? "start" : "center"}
              sideOffset={single ? 24 : 8}
              collisionPadding={16}
              className="z-50 max-ui-desktop:hidden"
            >
              <NavigationMenu.Popup className={megaMenuMotion}>
                <NavigationMenu.Viewport />
              </NavigationMenu.Popup>
            </NavigationMenu.Positioner>
          </NavigationMenu.Portal>
        </NavigationMenu.Root>
        <div
          className={cx(
            "ml-auto flex items-center gap-1 ui-tablet:gap-2",
            // 登录和图标是文字按钮，压在画面上时换成白字
            media && "[&_[data-on-media]]:text-ui-text-on-media",
          )}
        >
          {searchHref !== undefined && (
            <IconButton
              data-on-media
              href={searchHref}
              icon={<Search />}
              label="搜索"
              tooltip="bottom"
              className="max-ui-desktop:hidden"
            />
          )}
          {secondary && (
            <Button
              data-on-media
              href={secondary.href}
              variant="ghost"
              size="md"
              className="max-ui-tablet:hidden"
            >
              {secondary.label}
            </Button>
          )}
          {primary && (
            <Button href={primary.href} variant={media ? "inverse" : "primary"} size="md">
              {primary.label}
            </Button>
          )}
          <IconButton
            data-on-media
            icon={<Menu />}
            label="打开菜单"
            tooltip={false}
            aria-haspopup="dialog"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
            className="ui-desktop:hidden"
          />
        </div>
      </div>
      <MobileMenu
        open={mobileOpen}
        onOpenChange={setMobileOpen}
        brand={brand}
        homeHref={homeHref}
        entries={entries}
        primary={primary}
        secondary={secondary}
        defaultExpanded={entries.find(({ menu, current }) => menu && current)?.label}
      />
    </header>
  );
}

const navItem = (current: boolean | undefined, media: boolean) =>
  cx(
    "group/nav inline-flex min-h-10 items-center gap-1 rounded-ui-full px-4 text-ui-lg whitespace-nowrap transition-colors duration-ui-fast",
    // 高对比度下看不出品牌色，正在看的那一页描一圈边
    current
      ? "font-semibold forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1"
      : "font-medium",
    media
      ? "text-ui-text-on-media hover:bg-ui-bg-pressed focus-visible:outline-ui-text-on-media data-popup-open:bg-ui-bg-pressed"
      : cx(
          current ? "text-ui-brand-text" : "text-ui-text-primary",
          "hover:bg-ui-bg-hover data-popup-open:bg-ui-bg-hover",
        ),
    focusInner,
  );

function subscribeScroll(listener: () => void) {
  addEventListener("scroll", listener, { passive: true });
  return () => removeEventListener("scroll", listener);
}

/** 页面有没有离开最顶部。服务端按在顶部输出 */
const useScrolled = () =>
  useSyncExternalStore(
    subscribeScroll,
    () => scrollY > 0,
    () => false,
  );

/**
 * 跳到正文 SkipLink：放在页面的最前面，公告条也在它后面。
 * 平时看不见，键盘第一次按 Tab 停在这里，按回车越过导航。正文写 <main id="main" tabIndex={-1}>
 */
export function SkipLink({ href = "#main" }: { href?: string }) {
  return (
    <a
      href={href}
      className={cx(
        buttonClass({ variant: "elevated", size: "md" }),
        "not-focus:sr-only focus:fixed! focus:top-4 focus:left-4 focus:z-60",
      )}
    >
      跳到正文
    </a>
  );
}
