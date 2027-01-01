"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { Dialog } from "@base-ui/react/dialog";
import { ChevronRight, List, X } from "lucide-react";
import { type MouseEvent, useEffect, useId, useRef, useState } from "react";
import { Button } from "../basic/button.tsx";
import { IconButton } from "../basic/icon-button.tsx";
import { cx, focusInner } from "../common/lib.ts";
import { NavLink } from "../common/nav-link.tsx";
import { collapseMotion, dialogBackdropMotion, dialogMotion } from "../parts/transitions.ts";
import { useKeepInView } from "../parts/use-keep-in-view.ts";

export type SideNavLink = {
  label: string;
  href: string;
  /** 正在看的这一页 */
  current?: boolean;
};

/** 一级：直接跳转的写 href；有下一级的写 items，点了展开，自己没有页面 */
export type SideNavItem =
  | (SideNavLink & { items?: undefined })
  | { label: string; items: readonly SideNavLink[]; href?: undefined; current?: undefined };

export type SideNavGroup = {
  /** 组名，例如“开始使用” */
  title?: string;
  items: readonly SideNavItem[];
};

export type SideNavProps = {
  /** 最多两级，更深的内容拆成新的一组 */
  groups: readonly SideNavGroup[];
  /**
   * side 固定在正文左边，只在 1200 宽以上出现，外面的栏给它宽度，设计稿是 260。
   * button 是一个按钮，点开是同样的目录，只在窄屏出现，放在面包屑和标题之间。一页里两处都放
   */
  variant?: "side" | "button";
  /** 目录的名称，按钮上也写它 */
  label?: string;
  /** 只用来排布，例如 w-65 shrink-0 */
  className?: string;
};

/** 侧边目录 SideNav：文档和帮助中心的全部目录，跟着页面固定，自己可以滚动 */
export function SideNav({ groups, variant = "side", label = "文档目录", className }: SideNavProps) {
  if (variant === "button") return <SheetNav groups={groups} label={label} className={className} />;
  return (
    <Scroller
      groups={groups}
      label={label}
      className={cx(
        "sticky top-[calc(var(--height-ui-header-lg)+1.5rem)] max-h-[calc(100dvh-var(--height-ui-header-lg)-1.5rem)] self-start pb-6 max-ui-desktop:hidden",
        className,
      )}
    />
  );
}

/** 和主题里的断点 ui-desktop 一致：到了这个宽度换成固定的目录，弹出来的自动收起 */
const DESKTOP = "(width >= 75rem)";

function SheetNav({
  groups,
  label,
  className,
}: Required<Pick<SideNavProps, "groups" | "label">> & Pick<SideNavProps, "className">) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const desktop = matchMedia(DESKTOP);
    const close = () => desktop.matches && setOpen(false);
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, [open]);

  /** 站内跳转不刷新页面，点了链接要自己收起 */
  const closeOnLink = (event: MouseEvent) => {
    if (event.target instanceof Element && event.target.closest("a")) setOpen(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        render={
          <Button
            variant="secondary"
            size="md"
            icon={<List />}
            // 按钮高 40，触摸时点按的区域上下各多 2
            className={cx(
              "pointer-coarse:before:absolute pointer-coarse:before:inset-x-0 pointer-coarse:before:-inset-y-0.5 ui-desktop:hidden",
              className,
            )}
          >
            {label}
          </Button>
        }
      />
      <Dialog.Portal>
        <Dialog.Backdrop
          className={cx("fixed inset-0 z-50 bg-ui-bg-overlay", dialogBackdropMotion)}
        />
        <Dialog.Popup
          onClick={closeOnLink}
          className={cx(
            "fixed z-50 flex flex-col ground-ui-raised bg-ui-bg-raised shadow-ui-lg outline-none forced-colors:border",
            "max-ui-tablet:inset-x-0 max-ui-tablet:bottom-0 max-ui-tablet:max-h-[85dvh] max-ui-tablet:rounded-t-ui-3xl",
            "ui-tablet:inset-0 ui-tablet:m-auto ui-tablet:h-fit ui-tablet:max-h-[80dvh] ui-tablet:w-110 ui-tablet:rounded-ui-3xl",
            dialogMotion,
          )}
        >
          <div className="flex shrink-0 items-center justify-between gap-3 px-4 pt-5 pb-3 ui-tablet:px-8 ui-tablet:pt-8 ui-tablet:pb-4">
            <Dialog.Title className="text-ui-3xl leading-ui-snug font-ui-bold text-ui-text-primary">
              {label}
            </Dialog.Title>
            <Dialog.Close
              render={<IconButton icon={<X />} label="关闭目录" tooltip={false} variant="subtle" />}
            />
          </div>
          <Scroller
            groups={groups}
            label={label}
            roomy
            className="relative min-h-0 flex-1 overscroll-contain px-1 pb-[max(2rem,env(safe-area-inset-bottom))] ui-tablet:px-5"
          />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

type ScrollerProps = {
  groups: readonly SideNavGroup[];
  label: string;
  /** 手指点的，每一行高一些 */
  roomy?: boolean;
  className: string;
};

/** 目录本身。一打开就滚到正在看的那一页 */
function Scroller({ groups, label, roomy = false, className }: ScrollerProps) {
  const id = useId();
  const nav = useRef<HTMLElement>(null);
  const current = groups
    .flatMap(({ items }) => items.flatMap((item) => item.items ?? [item]))
    .find((item) => item.current);
  useKeepInView(nav, "[aria-current]", current?.href);
  return (
    <nav
      ref={nav}
      aria-label={label}
      className={cx("flex flex-col gap-5 overflow-y-auto", className)}
    >
      {groups.map(({ title, items }, index) => (
        <div key={title ?? index} className="flex flex-col gap-0.5">
          {title !== undefined && (
            <p
              id={`${id}-${index}`}
              className="px-3 py-2 text-ui-sm font-ui-semibold text-ui-text-tertiary"
            >
              {title}
            </p>
          )}
          <ul
            aria-labelledby={title === undefined ? undefined : `${id}-${index}`}
            className="flex flex-col gap-0.5"
          >
            {items.map((item) => (
              <li key={item.label}>
                {item.items ? (
                  <Branch label={item.label} items={item.items} roomy={roomy} />
                ) : (
                  <Leaf {...item} level={1} roomy={roomy} />
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

const row = (level: 1 | 2, roomy: boolean) =>
  cx(
    "flex w-full items-center gap-2 rounded-ui-lg py-1.5 pr-3 text-left text-ui-md transition-colors duration-ui-fast",
    level === 1 ? "pl-3" : "pl-8",
    roomy ? "min-h-11" : level === 1 ? "min-h-10" : "min-h-9",
    focusInner,
  );
const live = "hover:bg-ui-bg-hover active:bg-ui-bg-pressed";

function Leaf({
  label,
  href,
  current = false,
  level,
  roomy,
}: SideNavLink & { level: 1 | 2; roomy: boolean }) {
  return (
    <NavLink
      href={href}
      aria-current={current ? "page" : undefined}
      className={cx(
        row(level, roomy),
        current
          ? "bg-ui-brand-muted font-ui-semibold text-ui-brand-text forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1"
          : level === 1
            ? cx("font-ui-medium text-ui-text-primary", live)
            : cx("text-ui-text-secondary hover:text-ui-text-primary", live),
      )}
    >
      {label}
    </NavLink>
  );
}

type BranchProps = {
  label: string;
  items: readonly SideNavLink[];
  roomy: boolean;
};

/** 有下一级的一行。正在看的那一页在里面时一开始就展开 */
function Branch({ label, items, roomy }: BranchProps) {
  const inside = items.some(({ current }) => current);
  const [open, setOpen] = useState(inside);
  // 从别处跳到了里面的某一页，展开给人看
  const [was, setWas] = useState(inside);
  if (inside !== was) {
    setWas(inside);
    if (inside) setOpen(true);
  }
  return (
    <Collapsible.Root open={open} onOpenChange={setOpen}>
      <Collapsible.Trigger
        className={cx("group/branch", row(1, roomy), "font-ui-medium text-ui-text-primary", live)}
      >
        <span className="min-w-0 flex-1">{label}</span>
        <ChevronRight
          aria-hidden
          size={16}
          className="shrink-0 text-ui-text-secondary group-data-panel-open/branch:rotate-90"
        />
      </Collapsible.Trigger>
      <Collapsible.Panel hiddenUntilFound className={collapseMotion}>
        <ul className="flex flex-col gap-0.5 pt-0.5">
          {items.map((item) => (
            <li key={item.href}>
              <Leaf {...item} level={2} roomy={roomy} />
            </li>
          ))}
        </ul>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}
