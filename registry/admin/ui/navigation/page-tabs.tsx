"use client";

import { Toolbar } from "@base-ui/react/toolbar";
import { ChevronDown, X } from "lucide-react";
import { type Ref, useImperativeHandle, useLayoutEffect, useRef } from "react";
import { DropdownMenu, MenuItem } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { cx, focusInner, type IconComponent } from "@/components/ui/lib";
import { NavLink, type RenderLink } from "@/components/ui/nav-link";
import { useKeepInView } from "@/components/ui/parts/use-keep-in-view";

export type PageTabItem = {
  value: string;
  label: string;
  /** 页面的地址，点了直接跳转，不触发 onValueChange */
  href?: string;
  icon?: IconComponent;
  /** 有没保存的修改：关闭的位置换成圆点，悬停或键盘停到时变回叉。关之前由页面先确认 */
  unsaved?: boolean;
  /** 一直留着的写 false，例如首页 */
  closable?: boolean;
};

export type PageTabsProps = {
  items: readonly PageTabItem[];
  /** 当前页 */
  value: string;
  onValueChange?: (value: string) => void;
  /**
   * 点叉，或者停在页签上按 Delete。由页面从 items 里去掉它；
   * next 是关掉后该显示的一页：关的是当前页时是旁边的，否则还是当前页
   */
  onClose?: (value: string, next: string | undefined) => void;
  /** 读屏念的名称 */
  label?: string;
  renderLink?: RenderLink;
  className?: string;
  /** 指向当前页签。关闭前要先确认的，传给 ConfirmDialog 的 focusAfterConfirm */
  ref?: Ref<HTMLElement>;
};

const CURRENT = '[aria-current="page"]';

/** 多页签 PageTabs：在几个打开的页面之间来回切换。放不下时横向滚动，最右边能展开全部页签 */
export function PageTabs({
  items,
  value,
  onValueChange,
  onClose,
  label = "打开的页面",
  renderLink,
  className,
  ref,
}: PageTabsProps) {
  const bar = useRef<HTMLDivElement>(null);
  const current = () => bar.current?.querySelector<HTMLElement>(CURRENT) ?? null;
  useImperativeHandle(ref, current as () => HTMLElement);
  useKeepInView(bar, CURRENT, value);

  /** 正在关的一页原来排第几。它不见了以后，焦点落到补上来的一个 */
  const closing = useRef<{ value: string; index: number }>(undefined);
  useLayoutEffect(() => {
    const last = closing.current;
    if (!last || items.some((item) => item.value === last.value)) return;
    closing.current = undefined;
    // 要先确认的，关闭时焦点在确认框里，由确认框放回来
    if (document.activeElement !== document.body) return;
    const pages = bar.current?.querySelectorAll<HTMLElement>("[data-page]");
    pages?.[Math.min(last.index, pages.length - 1)]?.focus();
  }, [items]);

  const close = (item: PageTabItem) => {
    if (!onClose || item.closable === false) return;
    const index = items.indexOf(item);
    closing.current = { value: item.value, index };
    onClose(
      item.value,
      item.value === value ? (items[index + 1] ?? items[index - 1])?.value : value,
    );
  };

  return (
    <div className={cx("flex h-10 min-w-0 items-center gap-1 px-1", className)}>
      <Toolbar.Root
        ref={bar}
        aria-label={label}
        onFocusCapture={(event) => {
          const { currentTarget, relatedTarget, target } = event;
          const page = current();
          if (!relatedTarget || !page || target === page) return;
          if (currentTarget.contains(relatedTarget) || !target.matches(":focus-visible")) return;
          // 从外面按 Tab 进来时，先停在当前页上。拦住这一次，方向键才从当前页算起
          event.stopPropagation();
          page.focus();
        }}
        className="flex min-w-0 flex-1 gap-1 overflow-x-auto [scrollbar-width:none] motion-safe:scroll-smooth"
      >
        {items.map((item) => (
          <PageTab
            key={item.value}
            item={item}
            selected={item.value === value}
            onSelect={() => onValueChange?.(item.value)}
            onClose={onClose && item.closable !== false ? () => close(item) : undefined}
            renderLink={renderLink}
          />
        ))}
      </Toolbar.Root>
      <DropdownMenu
        align="end"
        trigger={<IconButton icon={ChevronDown} label="全部页签" size="sm" />}
      >
        {items.map(({ value: own, label: text, href, icon }) => (
          <MenuItem
            key={own}
            icon={icon}
            onSelect={href === undefined ? () => onValueChange?.(own) : undefined}
            render={
              href === undefined ? (
                <div aria-current={own === value ? "page" : undefined} />
              ) : (
                <NavLink
                  href={href}
                  renderLink={renderLink}
                  aria-current={own === value ? "page" : undefined}
                />
              )
            }
          >
            {text}
          </MenuItem>
        ))}
      </DropdownMenu>
    </div>
  );
}

type PageTabProps = {
  item: PageTabItem;
  selected: boolean;
  onSelect: () => void;
  onClose?: () => void;
  renderLink?: RenderLink;
};

function PageTab({
  item: { label, href, icon: Icon, unsaved = false },
  selected,
  onSelect,
  onClose,
  renderLink,
}: PageTabProps) {
  const shared = {
    "data-page": "",
    "aria-current": selected ? ("page" as const) : undefined,
    "aria-keyshortcuts": onClose && "Delete",
    onKeyDown: (event: React.KeyboardEvent) => {
      if (event.key === "Delete") onClose?.();
    },
    className: cx(
      "relative flex h-full items-center gap-1.5 rounded-ui-md pl-3 text-ui-sm whitespace-nowrap",
      onClose ? "pr-1.5" : "pr-3",
      focusInner,
      selected ? "font-medium text-ui-text-primary" : "text-ui-text-secondary",
    ),
  };
  const content = (
    <>
      {Icon && (
        <Icon size={14} className={selected ? "text-ui-brand-text" : "text-ui-text-secondary"} />
      )}
      {label}
      {unsaved && <span className="sr-only">，有未保存的修改</span>}
    </>
  );
  return (
    <div
      className={cx(
        "group/page flex h-8 shrink-0 items-center rounded-ui-md",
        selected
          ? "bg-ui-bg-surface inset-ring inset-ring-ui-border-default forced-colors:outline forced-colors:-outline-offset-1"
          : "transition-colors duration-ui-fast hover:bg-ui-bg-hover",
      )}
    >
      {href === undefined ? (
        <Toolbar.Button {...shared} onClick={onSelect}>
          {content}
        </Toolbar.Button>
      ) : (
        <Toolbar.Link {...shared} render={<NavLink href={href} renderLink={renderLink} />}>
          {content}
        </Toolbar.Link>
      )}
      {onClose && (
        // 位置一直留着，悬停出现叉时旁边的页签不会被推开
        <Toolbar.Button
          aria-label={`关闭${label}`}
          onClick={onClose}
          className={cx(
            "group/close relative mr-2 flex size-4 items-center justify-center rounded-ui-sm text-ui-text-secondary transition-[color,opacity] duration-ui-fast after:absolute after:-inset-1 hover:text-ui-text-primary",
            focusInner,
            !selected &&
              !unsaved &&
              "opacity-0 group-focus-within/page:opacity-100 group-hover/page:opacity-100 pointer-coarse:opacity-100",
          )}
        >
          {unsaved && (
            <span className="size-2 rounded-ui-full bg-ui-border-selected group-hover/page:hidden group-focus-visible/close:hidden forced-colors:bg-[Highlight]" />
          )}
          <X
            size={14}
            className={cx(
              unsaved && "hidden group-hover/page:block group-focus-visible/close:block",
            )}
          />
        </Toolbar.Button>
      )}
    </div>
  );
}
