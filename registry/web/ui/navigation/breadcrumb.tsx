"use client";

import { ArrowLeft, ChevronRight, Ellipsis } from "lucide-react";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { IconButton } from "@/components/ui/icon-button";
import { cx, focusRing } from "@/components/ui/lib";
import { NavLink } from "@/components/ui/nav-link";

export type BreadcrumbItem = {
  label: string;
  /** 只用来分类、没有自己页面的一级不写 */
  href?: string;
};

export type BreadcrumbProps = {
  /** 从最上级到当前页，当前页不能点 */
  items: readonly BreadcrumbItem[];
  /**
   * full 用在层级不少于三级时，手机上自动换成 back。
   * back 只留“返回上一级”，用在文章详情这类层级浅的页面
   */
  variant?: "full" | "back";
  /** 只用来排布，例如 mb-4 */
  className?: string;
};

/** 超过这么多级时收起中间的，留第一级和最后两级 */
const MOST = 4;

const link = cx(
  "rounded-ui-xs text-ui-text-secondary transition-colors duration-ui-fast hover:text-ui-text-primary",
  focusRing,
);

/** 面包屑 Breadcrumb：放在标题上方，说明这一页在哪里，也能往上走 */
export function Breadcrumb({ items, variant = "full", className }: BreadcrumbProps) {
  const list = useRef<HTMLOListElement>(null);
  const [expanded, setExpanded] = useState(false);
  const collapsed = !expanded && items.length > MOST;
  const parent = items.slice(0, -1).findLast(({ href }) => href !== undefined);

  /** 省略号点完就没了，焦点放到刚露出来的第一级上 */
  const expand = () => {
    flushSync(() => setExpanded(true));
    list.current?.querySelector<HTMLElement>("[data-middle] a, [data-middle] ~ li a")?.focus();
  };

  return (
    <nav aria-label="面包屑" className={className}>
      {parent?.href !== undefined && (
        <NavLink
          href={parent.href}
          className={cx(
            link,
            "relative inline-flex min-h-8 items-center gap-2 text-ui-lg pointer-coarse:before:absolute pointer-coarse:before:-inset-y-1.5 pointer-coarse:before:inset-x-0",
            variant === "full" && "ui-tablet:hidden",
          )}
        >
          <ArrowLeft size={20} className="shrink-0" />
          <span className="sr-only">返回</span>
          {parent.label}
        </NavLink>
      )}
      {variant === "full" && (
        <ol
          ref={list}
          className="flex min-h-8 flex-wrap items-center gap-x-1.5 text-ui-md max-ui-tablet:hidden"
        >
          {items.map(({ label, href }, index) => {
            const last = index === items.length - 1;
            const middle = items.length > MOST && index > 0 && index < items.length - 2;
            return [
              collapsed && index === 1 && (
                <li key="more" className={step}>
                  <Separator />
                  <IconButton
                    icon={<Ellipsis />}
                    label="展开中间几级"
                    variant="subtle"
                    size="sm"
                    onClick={expand}
                  />
                </li>
              ),
              // 收起的几级也留在页面里，搜索引擎读得到
              <li
                key={`${index}-${label}`}
                hidden={collapsed && middle}
                data-middle={middle || undefined}
                className={step}
              >
                {index > 0 && <Separator />}
                {last ? (
                  <span aria-current="page" className="font-medium text-ui-text-primary">
                    {label}
                  </span>
                ) : href !== undefined ? (
                  <NavLink href={href} className={link}>
                    {label}
                  </NavLink>
                ) : (
                  <span className="text-ui-text-secondary">{label}</span>
                )}
              </li>,
            ];
          })}
        </ol>
      )}
    </nav>
  );
}

const step = "flex min-h-8 min-w-0 items-center gap-1.5";

const Separator = () => (
  <ChevronRight aria-hidden size={16} className="shrink-0 text-ui-text-tertiary" />
);
