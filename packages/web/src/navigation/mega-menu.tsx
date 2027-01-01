"use client";

import { NavigationMenu } from "@base-ui/react/navigation-menu";
import type { ReactNode } from "react";
import { FeatureIcon } from "../basic/feature-icon.tsx";
import { cx, focusInner } from "../common/lib.ts";
import { CardMore } from "../basic/link.tsx";
import { NavLink } from "../common/nav-link.tsx";

export type MegaMenuLink = {
  label: string;
  /** 一句话说明，移动端菜单里不显示 */
  description?: string;
  href: string;
  /** 写好的图标，例如 <FileText /> */
  icon?: ReactNode;
  /** 正在看的那一页 */
  current?: boolean;
  external?: boolean;
};

export type MegaMenuContent = {
  /** 一组一栏，最多三栏 */
  groups: readonly { title?: string; links: readonly MegaMenuLink[] }[];
  /** 右边的推荐，整块能点 */
  feature?: {
    /** 写好的图片，会铺满 */
    image: ReactNode;
    title: string;
    description: string;
    href: string;
    /** 默认写“了解更多” */
    linkLabel?: string;
  };
};

/** 只有一组、没有推荐时是单列，HeaderNavItem 要写 menuAlign="item"；其余是分栏，和页面内容一样宽 */
const isSingleColumn = ({ groups, feature }: MegaMenuContent) => groups.length === 1 && !feature;

/**
 * 下拉大菜单 MegaMenu：入口多于五个时分组放，写在 HeaderNavItem 的 menu 里，手机上换成 Drawer。
 * 悬停和键盘都能打开，方向键在各项之间移动
 */
export function MegaMenu({ content }: { content: MegaMenuContent }) {
  const { groups, feature } = content;
  if (isSingleColumn(content))
    return (
      <div className="w-84 rounded-ui-2xl ground-ui-raised bg-ui-bg-raised p-3 shadow-ui-lg forced-colors:border">
        <Links links={groups[0]?.links ?? []} />
      </div>
    );
  return (
    <div className="flex w-[min(var(--width-ui-page),calc(100vw-4rem))] gap-6 rounded-ui-3xl ground-ui-raised bg-ui-bg-raised p-6 shadow-ui-lg forced-colors:border">
      <div className="flex min-w-0 flex-1 gap-4">
        {groups.map(({ title, links }, index) => (
          <div key={title ?? index} className="flex min-w-0 flex-1 flex-col gap-1">
            {title && (
              <p className="px-3 py-1 text-ui-sm font-ui-medium text-ui-text-tertiary">{title}</p>
            )}
            <Links links={links} />
          </div>
        ))}
      </div>
      {feature && (
        <div className="group/card relative flex w-80 shrink-0 flex-col gap-4 rounded-ui-2xl ground-ui-page bg-ui-bg-page p-4 forced-colors:border">
          <div className="relative h-32 overflow-hidden rounded-ui-lg bg-ui-bg-sunken *:size-full *:object-cover">
            {feature.image}
          </div>
          <div className="flex flex-col gap-0.5">
            <NavigationMenu.Link
              closeOnClick
              render={<NavLink href={feature.href} />}
              className="text-ui-lg font-ui-semibold text-ui-text-primary outline-none after:absolute after:inset-0 after:rounded-ui-2xl focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ui-border-focus"
            >
              {feature.title}
            </NavigationMenu.Link>
            <p className="text-ui-md text-ui-text-secondary">{feature.description}</p>
          </div>
          <CardMore>{feature.linkLabel ?? "了解更多"}</CardMore>
        </div>
      )}
    </div>
  );
}

const Links = ({ links }: { links: readonly MegaMenuLink[] }) => (
  <ul className="flex flex-col gap-1">
    {links.map(({ label, description, href, icon, current = false, external }) => (
      <li key={href}>
        <NavigationMenu.Link
          active={current}
          closeOnClick
          render={<NavLink href={href} external={external} />}
          className={cx(
            "flex gap-3 rounded-ui-xl p-3 transition-colors duration-ui-fast",
            current
              ? "bg-ui-brand-muted [--ui-feature-icon-bg:var(--color-ui-bg-raised)] forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1"
              : "hover:bg-ui-bg-hover active:bg-ui-bg-pressed",
            focusInner,
          )}
        >
          {icon && <FeatureIcon icon={icon} size="sm" />}
          <span className="flex min-w-0 flex-col gap-0.5">
            <span
              className={cx(
                "text-ui-lg font-ui-semibold",
                current ? "text-ui-brand-text" : "text-ui-text-primary",
              )}
            >
              {label}
            </span>
            {description && (
              <span className="text-ui-md text-ui-text-secondary">{description}</span>
            )}
          </span>
        </NavigationMenu.Link>
      </li>
    ))}
  </ul>
);
