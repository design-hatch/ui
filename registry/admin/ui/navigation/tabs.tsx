"use client";

import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { type ReactNode, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { cx } from "@/components/ui/lib";
import { NavLink, type RenderLink } from "@/components/ui/nav-link";
import { useKeepInView } from "@/components/ui/parts/use-keep-in-view";

export type TabItem<Value extends string = string> = {
  value: Value;
  label: string;
  /** 写在文字后面的数量 */
  count?: number;
  disabled?: boolean;
  /** 每一页有自己的地址时写，点了直接跳转，不触发 onValueChange */
  href?: string;
};

export type TabsProps<Value extends string> = {
  /** 读屏念的名称，例如“成员状态” */
  label: string;
  /** 2 到 7 个 */
  items: readonly TabItem<Value>[];
  value: Value;
  /** 能不能换由页面决定：不改 value，下划线和内容都不会动。全是链接时不用传 */
  onValueChange?: (value: Value) => void;
  /** 通到边的页面里单独占一条带，放在标题带下面：线通到两边，两端留 24 */
  band?: boolean;
  renderLink?: RenderLink;
  /** 当前这一页的内容。内容放在别处时不传 */
  children?: ReactNode;
  className?: string;
};

/**
 * 标签页 Tabs：切换同一对象的不同内容，不改变页面标题。
 * 整组只停一次 Tab，方向键移动，回车或空格才切换
 */
export function Tabs<Value extends string>({
  label,
  items,
  value,
  onValueChange,
  band = false,
  renderLink,
  children,
  className,
}: TabsProps<Value>) {
  const scroller = useRef<HTMLDivElement>(null);
  useKeepInView(scroller, "[data-active]", value);
  return (
    <BaseTabs.Root
      value={value}
      onValueChange={(next: Value) => {
        // 链接换到哪一页看地址，按住 ⌘ 点开新窗口时这里不该变
        if (!items.find((item) => item.value === next)?.href) onValueChange?.(next);
      }}
      className={cx("flex min-h-0 min-w-0 flex-col", className)}
    >
      <div className="relative isolate shrink-0 after:absolute after:inset-x-0 after:bottom-0 after:-z-1 after:h-px after:bg-ui-border-default forced-colors:after:bg-[CanvasText]">
        <BaseTabs.List
          ref={scroller}
          aria-label={label}
          className={cx(
            "relative flex gap-6 overflow-x-auto [scrollbar-width:none] motion-safe:scroll-smooth",
            // 两端多留 4，放得下焦点描边
            band ? "px-6" : "-mx-1 px-1",
          )}
        >
          {items.map((item) => {
            const { value: own, label: text, count, disabled, href } = item;
            const link = href !== undefined && !disabled;
            return (
              <BaseTabs.Tab
                key={own}
                value={own}
                disabled={disabled}
                nativeButton={!link}
                render={link ? <NavLink href={href} renderLink={renderLink} /> : undefined}
                className={cx(
                  "group/tab relative flex h-10 shrink-0 items-center text-ui-md whitespace-nowrap outline-none transition-colors duration-ui-fast",
                  "after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:transition-colors after:duration-ui-fast",
                  disabled
                    ? "text-ui-text-disabled"
                    : own === value
                      ? "font-medium text-ui-brand-text"
                      : "text-ui-text-secondary hover:text-ui-text-primary hover:after:bg-ui-border-default",
                )}
              >
                <span className="flex items-center gap-1.5 rounded-ui-xs outline-offset-2 outline-ui-border-focus group-focus-visible/tab:outline-2">
                  {text}
                  {count !== undefined && <Badge type="neutral" value={count} max={Infinity} />}
                </span>
              </BaseTabs.Tab>
            );
          })}
          <BaseTabs.Indicator className="absolute bottom-0 left-0 h-0.5 w-(--active-tab-width) translate-x-(--active-tab-left) bg-ui-border-selected transition-[translate,width] duration-ui-normal ease-ui-standard motion-reduce:transition-none forced-colors:bg-[Highlight]" />
        </BaseTabs.List>
      </div>
      {children !== undefined && (
        <BaseTabs.Panel
          key={value}
          value={value}
          className="flex min-h-0 flex-1 flex-col rounded-ui-xs outline-ui-border-focus focus-visible:outline-2"
        >
          {children}
        </BaseTabs.Panel>
      )}
    </BaseTabs.Root>
  );
}
