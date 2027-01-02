"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { ChevronRight } from "lucide-react";
import {
  createContext,
  type ReactNode,
  use,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cx, focusInner, mergeClasses } from "../common/lib.ts";
import { NavLink, type NavLinkProps } from "../common/nav-link.tsx";
import { elementsOf } from "../parts/elements.ts";
import { collapseMotion } from "../parts/transitions.ts";
import { useKeepInView } from "../parts/use-keep-in-view.ts";

export type SideNavProps = {
  /** 读屏念的名称，例如“文档目录” */
  label?: string;
  /**
   * 固定在正文旁边，跟着页面停住，自己滚动，只在 1200 宽以上出现，外面的栏给它宽度，设计稿是 260。
   * 放进对话框、抽屉里时传 false：不固定，每一行高一些，好用手指点
   */
  sticky?: boolean;
  /** 几个 SideNavGroup */
  children: ReactNode;
  /** 例如 w-65 shrink-0 */
  className?: string;
};

/** 每一行高不高，是不是在展开的一组里 */
const RowContext = createContext({ roomy: false, nested: false });

/** 侧边目录 SideNav：文档和帮助中心的全部目录，一打开就滚到正在看的那一页 */
export function SideNav({ label = "文档目录", sticky = true, children, className }: SideNavProps) {
  const nav = useRef<HTMLElement>(null);
  /** 放进对话框时，滚动的是外面那一层 */
  const scroller = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState<string | null>();
  useLayoutEffect(() => {
    scroller.current = scrollerOf(nav.current);
    setCurrent(nav.current?.querySelector("[aria-current]")?.getAttribute("href"));
  });
  useKeepInView(scroller, "[aria-current]", current);
  return (
    <nav
      ref={nav}
      aria-label={label}
      className={mergeClasses(
        "flex flex-col gap-5",
        sticky &&
          "sticky top-[calc(var(--height-ui-header-lg)+1.5rem)] max-h-[calc(100dvh-var(--height-ui-header-lg)-1.5rem)] self-start overflow-y-auto pb-6 max-ui-desktop:hidden",
        className,
      )}
    >
      <RowContext value={{ roomy: !sticky, nested: false }}>{children}</RowContext>
    </nav>
  );
}

/** 从目录往外找第一个能滚的，不算整个页面 */
function scrollerOf(nav: HTMLElement | null) {
  for (let at = nav; at && at !== document.body; at = at.parentElement)
    if (/auto|scroll/.test(getComputedStyle(at).overflowY)) return at;
  return nav;
}

export type SideNavGroupProps = {
  /** 组名，例如“开始使用” */
  title?: ReactNode;
  /** 几个 SideNavItem、SideNavBranch */
  children: ReactNode;
  className?: string;
  classNames?: { title?: string };
};

/** 目录里的一组。最多两级，更深的内容拆成新的一组 */
export function SideNavGroup({ title, children, className, classNames }: SideNavGroupProps) {
  const id = useId();
  return (
    <div className={mergeClasses("flex flex-col gap-0.5", className)}>
      {title && (
        <p
          id={id}
          className={mergeClasses(
            "px-3 py-2 text-ui-sm font-ui-semibold text-ui-text-tertiary",
            classNames?.title,
          )}
        >
          {title}
        </p>
      )}
      <ul aria-labelledby={title ? id : undefined} className="flex flex-col gap-0.5">
        {children}
      </ul>
    </div>
  );
}

/** 一行的排布。缩进和高矮跟着它放在哪里 */
function useRow() {
  const { roomy, nested } = use(RowContext);
  return {
    nested,
    row: cx(
      "flex w-full items-center gap-2 rounded-ui-lg py-1.5 pr-3 text-left text-ui-md transition-colors duration-ui-fast",
      nested ? "pl-8" : "pl-3",
      roomy ? "min-h-11" : nested ? "min-h-9" : "min-h-ui-control-md",
      focusInner,
    ),
  };
}

const live = "hover:bg-ui-bg-hover active:bg-ui-bg-pressed";

export type SideNavItemProps = Omit<NavLinkProps, "className" | "style" | "aria-current"> & {
  /** 正在看的这一页 */
  current?: boolean;
  /** 左边，例如一个图标 */
  leading?: ReactNode;
  /** 右边，例如 <Tag>新</Tag> */
  trailing?: ReactNode;
  /** 写在链接上，例如留白、字重 */
  className?: string;
};

/** 目录里的一页。放进 SideNavGroup 是一级，放进 SideNavBranch 是二级，往里缩 */
export function SideNavItem({
  current = false,
  leading,
  trailing,
  children,
  className,
  ...link
}: SideNavItemProps) {
  const { row, nested } = useRow();
  return (
    <li>
      <NavLink
        {...link}
        aria-current={current ? "page" : undefined}
        className={mergeClasses(
          row,
          current
            ? "bg-ui-brand-muted font-ui-semibold text-ui-brand-text forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1"
            : nested
              ? cx("text-ui-text-secondary hover:text-ui-text-primary", live)
              : cx("font-ui-medium text-ui-text-primary", live),
          className,
        )}
      >
        {leading}
        {children}
        {trailing && <span className="ml-auto flex shrink-0 items-center">{trailing}</span>}
      </NavLink>
    </li>
  );
}

export type SideNavBranchProps = {
  label: ReactNode;
  /** 左边，例如一个图标 */
  leading?: ReactNode;
  /** 右边，在箭头前面 */
  trailing?: ReactNode;
  /** 几个 SideNavItem，直接放在里面。里面有正在看的那一页时自己展开 */
  children: ReactNode;
  className?: string;
};

/** 有下一级的一行，点了展开，自己没有页面 */
export function SideNavBranch({
  label,
  leading,
  trailing,
  children,
  className,
}: SideNavBranchProps) {
  const inside = elementsOf<SideNavItemProps>(children).some(({ props }) => props.current);
  const [open, setOpen] = useState(inside);
  // 从别处跳到了里面的某一页，展开给人看
  const [was, setWas] = useState(inside);
  if (inside !== was) {
    setWas(inside);
    if (inside) setOpen(true);
  }
  const { row } = useRow();
  const { roomy } = use(RowContext);
  return (
    <Collapsible.Root open={open} onOpenChange={setOpen} render={<li />}>
      <Collapsible.Trigger
        className={mergeClasses(
          "group/branch",
          row,
          "font-ui-medium text-ui-text-primary",
          live,
          className,
        )}
      >
        {leading}
        <span className="min-w-0 flex-1">{label}</span>
        {trailing}
        <ChevronRight
          aria-hidden
          size={16}
          className="shrink-0 text-ui-text-secondary group-data-panel-open/branch:rotate-90"
        />
      </Collapsible.Trigger>
      <Collapsible.Panel hiddenUntilFound className={collapseMotion}>
        <ul className="flex flex-col gap-0.5 pt-0.5">
          <RowContext value={{ roomy, nested: true }}>{children}</RowContext>
        </ul>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}
