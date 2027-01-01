"use client";

import { NavigationMenu } from "@base-ui/react/navigation-menu";
import { ChevronDown } from "lucide-react";
import {
  createContext,
  type ReactElement,
  type ReactNode,
  type RefObject,
  use,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { buttonClass } from "../basic/button.tsx";
import { cx, focusInner, mergeClasses, pageWidth } from "../common/lib.ts";
import { NavLink } from "../common/nav-link.tsx";
import { type MenuAlign, MenuAlignContext } from "../parts/menu-align.ts";
import { MenuLinkContext } from "../parts/menu-link.ts";
import { megaMenuMotion } from "../parts/transitions.ts";

type Header = {
  /** 正盖在深色画面上，字是白的 */
  media: boolean;
  /** 导航里那一行，分栏的菜单和它对齐 */
  row: RefObject<HTMLDivElement | null>;
  /** 有菜单打开时，导航换成白底 */
  setMenuOpen: (open: boolean) => void;
};

const HeaderContext = createContext<Header>({
  media: false,
  row: { current: null },
  setMenuOpen: () => {},
});

export type SiteHeaderProps = {
  /** 最左边，一般是标志，点了回首页 */
  leading?: ReactNode;
  /** 一级入口，放 HeaderNav */
  children?: ReactNode;
  /** 最右边，例如搜索、登录、一个主要按钮，和打开 Drawer 的按钮。哪些在手机上不显示，自己写断点 */
  trailing?: ReactNode;
  /**
   * page 在最顶部时透明，往下滚变成白底。solid 一直白底，用在文章、文档这类阅读的页面。
   * media 用在首屏铺满深色画面时：导航盖在画面上，下面第一块内容会顶到页面最上边，
   * 里面的字、按钮和标志自己换成压在照片上的颜色
   */
  tone?: "page" | "solid" | "media";
  className?: string;
  classNames?: {
    /** 放内容的那一行：宽度、高度、间隔 */
    content?: string;
  };
};

/**
 * 顶部导航 SiteHeader：固定在页面上边，只管位置、底色和高度。
 * 高度是 --height-ui-header（手机）和 --height-ui-header-lg（平板起），改它们，页内跳转、侧边目录、轻提示会跟着让开
 */
export function SiteHeader({
  leading,
  children,
  trailing,
  tone = "page",
  className,
  classNames,
}: SiteHeaderProps) {
  const scrolled = useScrolled();
  const row = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const raised = tone === "solid" || scrolled || menuOpen;
  const media = tone === "media" && !raised;
  return (
    <header
      className={mergeClasses(
        "sticky top-0 z-40 text-(--ui-ground-text) transition-[background-color,box-shadow] duration-ui-normal ease-ui-standard",
        raised
          ? "ground-ui-raised bg-ui-bg-raised shadow-ui-sm forced-colors:outline"
          : "shadow-none",
        // 压在深色画面上，悬停的颜色按深色主题取。高对比度下字换成系统的颜色，要垫上底才看得清
        media && "dark ground-ui-media forced-colors:bg-[Canvas]",
        tone === "media" && "-mb-(--height-ui-header) ui-tablet:-mb-(--height-ui-header-lg)",
        className,
      )}
    >
      <div
        ref={row}
        className={mergeClasses(
          pageWidth,
          "flex h-ui-header items-center gap-4 ui-tablet:h-ui-header-lg ui-desktop:gap-8",
          classNames?.content,
        )}
      >
        <HeaderContext value={{ media, row, setMenuOpen }}>
          {leading}
          {children}
          {trailing && (
            <div className="ml-auto flex items-center gap-1 ui-tablet:gap-2">{trailing}</div>
          )}
        </HeaderContext>
      </div>
    </header>
  );
}

/** 每一项的菜单怎么对齐，由各项自己登记 */
const AlignContext = createContext<Map<string, MenuAlign>>(new Map());
/** 现在展开的是哪一项，没有时是 null */
const OpenContext = createContext<{ value: string | null; close: () => void }>({
  value: null,
  close: () => {},
});

export type HeaderNavProps = {
  /** 放 HeaderNavItem，五个左右 */
  children: ReactNode;
  /** 一开始展开哪个菜单，写那一项的 label。只用来看样子 */
  defaultOpen?: string;
  className?: string;
};

/** 顶部导航里横着排的一级入口，1200 宽以上才显示，窄的时候收进 Drawer。悬停、点按和键盘都能展开菜单 */
export function HeaderNav({ children, defaultOpen, className }: HeaderNavProps) {
  const { row, setMenuOpen } = use(HeaderContext);
  const [value, setValue] = useState<string | null>(defaultOpen ?? null);
  const [aligns] = useState(() => new Map<string, MenuAlign>());
  // 收起时动画还没放完，位置要按刚才那个菜单算，不然会跳一下
  const [align, setAlign] = useState<MenuAlign>("page");
  const hoveredAt = useRef(Number.NEGATIVE_INFINITY);

  const change = (next: string | null) => {
    setValue(next);
    setMenuOpen(next !== null);
    if (next !== null) setAlign(aligns.get(next) ?? "page");
  };
  // 里面的各项已经登记好了
  useLayoutEffect(() => {
    if (defaultOpen !== undefined) change(defaultOpen);
  }, []);

  return (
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
        if (next === null && details.reason === "trigger-press" && time - hoveredAt.current < 500) {
          details.cancel();
          return;
        }
        change(next);
      }}
      className={mergeClasses("hidden ui-desktop:block", className)}
    >
      <AlignContext value={aligns}>
        <OpenContext value={{ value, close: () => change(null) }}>
          <NavigationMenu.List className="flex">{children}</NavigationMenu.List>
        </OpenContext>
      </AlignContext>
      <NavigationMenu.Portal>
        <NavigationMenu.Positioner
          anchor={align === "item" ? undefined : row}
          align={align === "item" ? "start" : "center"}
          // 都停在导航下面 8 的地方。这一项只有 40 高，在 72 高的导航中间，要多让开 16
          sideOffset={({ anchor }) => (align === "item" ? gapBelow(row.current, anchor.height) : 8)}
          collisionPadding={16}
          className="z-50 max-ui-desktop:hidden"
        >
          <NavigationMenu.Popup className={megaMenuMotion}>
            <NavigationMenu.Viewport />
          </NavigationMenu.Popup>
        </NavigationMenu.Positioner>
      </NavigationMenu.Portal>
    </NavigationMenu.Root>
  );
}

/** 入口在导航正中间，菜单要停在导航下面 8 的地方，离入口多远 */
const gapBelow = (row: HTMLElement | null, item: number) =>
  ((row?.offsetHeight ?? item) - item) / 2 + 8;

export type HeaderNavItemProps = {
  label: string;
  /** 正在看的页面，或者它下面的某一页 */
  current?: boolean;
  /** 例如留白。箭头大小写 [&>svg]:size-5 */
  className?: string;
} & (
  | { href: string; menu?: undefined }
  | {
      /** 展开的菜单，放 MegaMenu，怎么对齐由它的 variant 定。放自己写的面板时和页面内容对齐，里面的链接用 NavLink */
      menu: ReactNode;
      href?: undefined;
    }
);

/** 一级入口：直接跳转的写 href，有下一级的写 menu */
export function HeaderNavItem({
  label,
  current = false,
  href,
  menu,
  className,
}: HeaderNavItemProps) {
  const { media } = use(HeaderContext);
  const aligns = use(AlignContext);
  const open = use(OpenContext);
  const alignTo = useCallback(
    (align: MenuAlign) => {
      aligns.set(label, align);
    },
    [aligns, label],
  );
  return (
    <NavigationMenu.Item
      value={label}
      // 用键盘走到别的入口时，收起刚才打开的那个。鼠标点击也会带来焦点，那时由点击决定开还是关
      onFocus={({ target }) => {
        if (open.value !== null && open.value !== label && target.matches(":focus-visible"))
          open.close();
      }}
    >
      {href === undefined ? (
        <>
          <NavigationMenu.Trigger className={navItem(current, media, className)}>
            {label}
            <ChevronDown size={16} className="shrink-0 group-data-popup-open/nav:rotate-180" />
          </NavigationMenu.Trigger>
          {/* 收起时也留在页面里，搜索引擎才读得到这些链接 */}
          <NavigationMenu.Content keepMounted>
            <MenuAlignContext value={alignTo}>
              <MenuLinkContext value={MenuLink}>{menu}</MenuLinkContext>
            </MenuAlignContext>
          </NavigationMenu.Content>
        </>
      ) : (
        <NavigationMenu.Link
          active={current}
          render={<NavLink href={href} />}
          className={navItem(current, media, className)}
        >
          {label}
        </NavigationMenu.Link>
      )}
    </NavigationMenu.Item>
  );
}

/** 菜单里的链接，样子和去哪里都由 NavLink 自己定 */
const MenuLink = ({ render }: { render: ReactElement }) => (
  <NavigationMenu.Link closeOnClick render={render} />
);

const navItem = (current: boolean, media: boolean, className: string | undefined) =>
  mergeClasses(
    "group/nav inline-flex min-h-ui-control-md items-center gap-1 rounded-ui-full px-4 text-ui-lg whitespace-nowrap transition-colors duration-ui-fast",
    // 高对比度下看不出品牌色，正在看的那一页描一圈边
    current
      ? "font-ui-semibold forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1"
      : "font-ui-medium",
    current ? "text-(--ui-link-text)" : "text-(--ui-ground-text)",
    media
      ? "hover:bg-ui-bg-pressed data-popup-open:bg-ui-bg-pressed"
      : "hover:bg-ui-bg-hover data-popup-open:bg-ui-bg-hover",
    focusInner,
    className,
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

export type SkipLinkProps = {
  href?: string;
  /** 按钮上的字 */
  children?: ReactNode;
};

/**
 * 跳到正文 SkipLink：放在页面的最前面，公告条也在它后面。
 * 平时看不见，键盘第一次按 Tab 停在这里，按回车越过导航。正文写 <main id="main" tabIndex={-1}>
 */
export function SkipLink({ href = "#main", children = "跳到正文" }: SkipLinkProps) {
  return (
    <a
      href={href}
      className={cx(
        buttonClass({ variant: "secondary", size: "md" }),
        "not-focus:sr-only focus:fixed! focus:top-4 focus:left-4 focus:z-60",
      )}
    >
      {children}
    </a>
  );
}
