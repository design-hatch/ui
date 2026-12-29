"use client";

import { ChevronRight, Ellipsis } from "lucide-react";
import { Fragment } from "react";
import { DropdownMenu, MenuItem } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { cx, focusOuter } from "@/components/ui/lib";
import { NavLink, type RenderLink } from "@/components/ui/nav-link";

export type BreadcrumbItem = {
  label: string;
  /** 只用来分类、没有自己页面的一级不写 */
  href?: string;
};

export type BreadcrumbProps = {
  /** 从最上级到当前页，当前页不能点 */
  items: readonly BreadcrumbItem[];
  renderLink?: RenderLink;
};

/** 面包屑 Breadcrumb：从二级页面开始显示。超过 4 级时，中间收成省略号，点开可以选 */
export function Breadcrumb({ items, renderLink }: BreadcrumbProps) {
  const more = items.length > 4;
  const hidden = more ? items.slice(1, -2) : [];
  const shown = more ? [...items.slice(0, 1), ...items.slice(-2)] : items;
  return (
    <nav aria-label="面包屑" className="min-w-0">
      <ol className="flex min-w-0 items-center gap-1.5 text-ui-md whitespace-nowrap">
        {shown.map(({ label, href }, index) => {
          const last = index === shown.length - 1;
          return (
            <Fragment key={`${index}-${label}`}>
              {index > 0 && <Separator />}
              {index === 1 && hidden.length > 0 && (
                <>
                  <li className="flex">
                    <DropdownMenu
                      trigger={<IconButton icon={Ellipsis} label="中间的层级" size="sm" />}
                    >
                      {hidden.map((item) => (
                        <MenuItem
                          key={item.label}
                          disabled={!item.href}
                          render={
                            item.href ? (
                              <NavLink href={item.href} renderLink={renderLink} />
                            ) : undefined
                          }
                        >
                          {item.label}
                        </MenuItem>
                      ))}
                    </DropdownMenu>
                  </li>
                  <Separator />
                </>
              )}
              {/* 只有最后一级会截断。高对比度下前面几级不裁，链接的焦点框才画得全 */}
              <li
                className={cx(
                  "min-w-0 truncate",
                  !last && "shrink-0 forced-colors:overflow-visible",
                )}
              >
                {last ? (
                  <span aria-current="page" className="font-medium text-ui-text-primary">
                    {label}
                  </span>
                ) : href ? (
                  <NavLink
                    href={href}
                    renderLink={renderLink}
                    className={cx(
                      "rounded-ui-xs text-ui-text-secondary transition-colors duration-ui-fast hover:text-ui-text-primary",
                      focusOuter,
                    )}
                  >
                    {label}
                  </NavLink>
                ) : (
                  <span className="text-ui-text-secondary">{label}</span>
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}

const Separator = () => (
  <li aria-hidden className="shrink-0 text-ui-text-tertiary">
    <ChevronRight size={14} />
  </li>
);
