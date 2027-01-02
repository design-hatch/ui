"use client";

import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { type ReactNode, useRef } from "react";
import { Badge } from "../display/badge.tsx";
import { cx, focusInner, type IconComponent, mergeClasses } from "../common/lib.ts";
import { NavLink } from "../common/nav-link.tsx";
import { useDisabled } from "../parts/disabled.ts";
import { useKeepInView } from "../parts/use-keep-in-view.ts";

export type TabItem<Value extends string = string> = {
  value: Value;
  label: string;
  /** 文字前面 */
  icon?: IconComponent;
  /** 文字后面，传数字就是灰底的数量。要换样子时传节点 */
  badge?: ReactNode;
  disabled?: boolean;
  /** 每一页有自己的地址时写，点了直接跳转，不触发 onValueChange */
  href?: string;
};

export type TabsProps<Value extends string> = {
  /** line 是下划线；bar 也是，线通到两边、两端留 24，在通到边的页面里单独占一条；pill 是带底色的一排，例如保存的视图 */
  variant?: "line" | "bar" | "pill";
  /** 读屏念的名称，例如“成员状态” */
  label: string;
  /** 2 到 7 个 */
  items: readonly TabItem<Value>[];
  value: Value;
  /** 能不能换由页面决定：不改 value，下划线和内容都不会动。全是链接时不用传 */
  onValueChange?: (value: Value) => void;
  /** 接在这一排右边，例如加号、保存。几样东西直接并排，不用再包一层 */
  trailing?: ReactNode;
  /** 当前这一页的内容。内容放在别处时不传 */
  children?: ReactNode;
  className?: string;
  classNames?: {
    /** 一整排，连同 trailing */
    header?: string;
    /** 能左右滚动的几个标签 */
    list?: string;
    item?: string;
    /** 放当前这一页内容的那块 */
    content?: string;
  };
};

const LINE = {
  tab: cx(
    "group/tab flex h-10 outline-none",
    "after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:transition-colors after:duration-ui-fast",
  ),
  selected: "text-ui-brand-text font-ui-medium",
  other: "text-ui-text-secondary hover:text-ui-text-primary hover:after:bg-ui-border-default",
  text: "flex items-center gap-1.5 rounded-ui-xs outline-offset-2 outline-ui-border-focus group-focus-visible/tab:outline-2",
};
const PILL = {
  tab: cx("group/tab flex h-ui-control-sm rounded-ui-md px-3", focusInner),
  selected:
    "bg-ui-brand-muted font-ui-medium text-ui-brand-text forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1",
  other: "text-ui-text-secondary hover:bg-ui-bg-hover active:bg-ui-bg-pressed",
  text: "flex items-center gap-1.5",
};

/**
 * 标签页 Tabs：切换同一对象的不同内容，不改变页面标题。
 * 整组只停一次 Tab，方向键移动，回车或空格才切换
 */
export function Tabs<Value extends string>({
  variant = "line",
  label,
  items,
  value,
  onValueChange,
  trailing,
  children,
  className,
  classNames,
}: TabsProps<Value>) {
  const scroller = useRef<HTMLDivElement>(null);
  useKeepInView(scroller, "[data-active]", value);
  const outer = useDisabled();
  const line = variant !== "pill";
  const look = line ? LINE : PILL;
  return (
    <BaseTabs.Root
      value={value}
      onValueChange={(next: Value) => {
        // 链接换到哪一页看地址，按住 ⌘ 点开新窗口时这里不该变
        if (!items.find((item) => item.value === next)?.href) onValueChange?.(next);
      }}
      className={mergeClasses("flex min-h-0 min-w-0 flex-col", className)}
    >
      <div
        className={mergeClasses(
          "relative isolate flex shrink-0 items-center gap-1",
          line &&
            "after:absolute after:inset-x-0 after:bottom-0 after:-z-1 after:h-px after:bg-ui-border-default forced-colors:after:bg-[CanvasText]",
          classNames?.header,
        )}
      >
        <BaseTabs.List
          ref={scroller}
          aria-label={label}
          className={mergeClasses(
            "relative flex min-w-0 overflow-x-auto [scrollbar-width:none] motion-safe:scroll-smooth",
            // 两端多留 4，放得下焦点描边
            line ? cx("flex-1 gap-6", variant === "bar" ? "px-6" : "-mx-1 px-1") : "gap-1",
            classNames?.list,
          )}
        >
          {items.map((item) => {
            const { value: own, label: text, icon: Icon, badge, href } = item;
            const disabled = outer || item.disabled;
            const link = href !== undefined && !disabled;
            return (
              <BaseTabs.Tab
                key={own}
                value={own}
                disabled={disabled}
                nativeButton={!link}
                render={link ? <NavLink href={href} /> : undefined}
                className={mergeClasses(
                  "relative shrink-0 items-center text-ui-md whitespace-nowrap transition-colors duration-ui-fast",
                  look.tab,
                  disabled ? "text-ui-text-disabled" : own === value ? look.selected : look.other,
                  classNames?.item,
                )}
              >
                <span className={look.text}>
                  {Icon && <Icon size={14} className="shrink-0" />}
                  {text}
                  {typeof badge === "number" ? (
                    <Badge tone="neutral" count={badge} max={Infinity} />
                  ) : (
                    badge
                  )}
                </span>
              </BaseTabs.Tab>
            );
          })}
          {line && (
            <BaseTabs.Indicator className="absolute bottom-0 left-0 h-0.5 w-(--active-tab-width) translate-x-(--active-tab-left) bg-ui-border-selected transition-[translate,width] duration-ui-normal ease-ui-standard motion-reduce:transition-none forced-colors:bg-[Highlight]" />
          )}
        </BaseTabs.List>
        {trailing}
      </div>
      {children !== undefined && (
        <BaseTabs.Panel
          key={value}
          value={value}
          className={mergeClasses(
            "flex min-h-0 flex-1 flex-col rounded-ui-xs outline-ui-border-focus focus-visible:outline-2",
            classNames?.content,
          )}
        >
          {children}
        </BaseTabs.Panel>
      )}
    </BaseTabs.Root>
  );
}
