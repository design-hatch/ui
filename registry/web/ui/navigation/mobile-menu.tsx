"use client";

import { Accordion } from "@base-ui/react/accordion";
import { Dialog } from "@base-ui/react/dialog";
import { ChevronDown, X } from "lucide-react";
import { type MouseEvent, type ReactNode, useEffect } from "react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { cx, focusInner, focusRing } from "@/components/ui/lib";
import type { MegaMenuContent } from "@/components/ui/mega-menu";
import { NavLink } from "@/components/ui/nav-link";
import {
  accordionMotion,
  mobileMenuBackdropMotion,
  mobileMenuMotion,
} from "@/components/ui/parts/transitions";

/** 一级入口：直接跳转的写 href，有下一级的写 menu */
export type NavEntry = {
  label: string;
  /** 正在看的页面，或者它下面的某一页 */
  current?: boolean;
} & ({ href: string; menu?: undefined } | { menu: MegaMenuContent; href?: undefined });

/** 顶部导航和菜单底部的行动，两边是同一句文案 */
export type NavAction = { label: string; href: string };

export type MobileMenuProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  brand: string;
  homeHref: string;
  entries: readonly NavEntry[];
  /** 主要的行动，例如“免费开始” */
  primary?: NavAction;
  /** 次要的行动，例如“登录” */
  secondary?: NavAction;
  /** 一开始展开哪一组，写入口的名称 */
  defaultExpanded?: string;
};

/** 和主题里的断点 ui-desktop 一致：到了这个宽度换成横着的导航，菜单自动收起 */
const DESKTOP = "(width >= 75rem)";

const row = cx(
  "flex w-full items-center rounded-ui-lg text-left transition-colors duration-ui-fast hover:bg-ui-bg-hover active:bg-ui-bg-pressed",
  focusInner,
);

/** 高对比度下看不出品牌色，正在看的那一页描一圈边 */
const edge =
  "forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1";

/**
 * 移动端菜单 MobileMenu：手机上铺满整屏，平板上从右边滑出 375 宽。
 * SiteHeader 里已经带着，一般不用单独放。打开后焦点在里面循环，按 Esc 关闭，回到打开它的按钮
 */
export function MobileMenu({
  open,
  onOpenChange,
  brand,
  homeHref,
  entries,
  primary,
  secondary,
  defaultExpanded,
}: MobileMenuProps) {
  useEffect(() => {
    if (!open) return;
    const desktop = matchMedia(DESKTOP);
    const close = () => desktop.matches && onOpenChange(false);
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, [open, onOpenChange]);

  /** 站内跳转不刷新页面，点了链接要自己收起 */
  const closeOnLink = (event: MouseEvent) => {
    if (event.target instanceof Element && event.target.closest("a")) onOpenChange(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop
          className={cx(
            "fixed inset-0 z-50 hidden bg-ui-bg-overlay ui-tablet:block",
            mobileMenuBackdropMotion,
          )}
        />
        <Dialog.Popup
          onClick={closeOnLink}
          className={cx(
            "fixed inset-y-0 right-0 z-50 flex w-full flex-col bg-ui-bg-raised outline-none ui-tablet:w-[375px] forced-colors:ui-tablet:border-l",
            mobileMenuMotion,
          )}
        >
          <Dialog.Title className="sr-only">菜单</Dialog.Title>
          <div className="flex h-14 shrink-0 items-center justify-between px-4">
            <NavLink href={homeHref} className={cx("rounded-ui-md", focusRing)}>
              <BrandLogo name={brand} />
            </NavLink>
            <Dialog.Close render={<IconButton icon={<X />} label="关闭菜单" tooltip={false} />} />
          </div>
          <nav aria-label="主导航" className="relative min-h-0 flex-1 overflow-y-auto px-2 py-2">
            <Accordion.Root
              defaultValue={defaultExpanded === undefined ? [] : [defaultExpanded]}
              render={<ul className="flex flex-col gap-1" />}
            >
              {entries.map((entry) => (
                <Entry key={entry.label} entry={entry} />
              ))}
            </Accordion.Root>
          </nav>
          {(primary || secondary) && (
            <div className="flex shrink-0 flex-col gap-3 px-4 pt-4 pb-[max(2rem,env(safe-area-inset-bottom))]">
              {primary && <Button href={primary.href}>{primary.label}</Button>}
              {secondary && (
                <Button href={secondary.href} variant="secondary">
                  {secondary.label}
                </Button>
              )}
            </div>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Entry({ entry }: { entry: NavEntry }) {
  const look = cx(
    row,
    "min-h-14 gap-2 px-2 text-ui-xl font-semibold",
    // 有下一级的不变色，正在看的那一页在展开的列表里标出来
    entry.current && !entry.menu ? cx("text-ui-brand-text", edge) : "text-ui-text-primary",
  );
  if (!entry.menu)
    return (
      <li>
        <NavLink
          href={entry.href}
          aria-current={entry.current ? "page" : undefined}
          className={look}
        >
          {entry.label}
        </NavLink>
      </li>
    );
  return (
    <Accordion.Item value={entry.label} render={<li />}>
      <Accordion.Header>
        <Accordion.Trigger className={cx("group/entry", look)}>
          <span className="flex-1">{entry.label}</span>
          <ChevronDown
            size={20}
            className="shrink-0 text-ui-text-secondary group-data-panel-open/entry:rotate-180"
          />
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Panel className={accordionMotion}>
        <ul className="flex flex-col gap-1 pt-1">
          {entry.menu.groups
            .flatMap(({ links }) => links)
            .map(({ label, href, current, external }) => (
              <SubLink key={href} href={href} current={current} external={external}>
                {label}
              </SubLink>
            ))}
        </ul>
      </Accordion.Panel>
    </Accordion.Item>
  );
}

type SubLinkProps = {
  href: string;
  current?: boolean;
  external?: boolean;
  children: ReactNode;
};

const SubLink = ({ href, current, external, children }: SubLinkProps) => (
  <li>
    <NavLink
      href={href}
      external={external}
      aria-current={current ? "page" : undefined}
      className={cx(
        row,
        "min-h-12 pr-2 pl-5 text-ui-lg",
        current ? cx("font-semibold text-ui-brand-text", edge) : "text-ui-text-secondary",
      )}
    >
      {children}
    </NavLink>
  </li>
);
