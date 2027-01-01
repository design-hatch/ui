"use client";

import { Accordion } from "@base-ui/react/accordion";
import { Dialog } from "@base-ui/react/dialog";
import { ChevronDown, X } from "lucide-react";
import {
  createContext,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  use,
  useEffect,
  useState,
} from "react";
import { IconButton } from "../basic/icon-button.tsx";
import { ActionTarget, type Target } from "../common/action-target.tsx";
import { cx, focusInner, mergeClasses } from "../common/lib.ts";
import { accordionMotion, drawerBackdropMotion, drawerMotion } from "../parts/transitions.ts";

export type DrawerClassNames = {
  /** 整块面板：平板上的宽度、底色 */
  panel?: string;
  /** 最上面的一行：高度、左右留白 */
  header?: string;
  /** 中间能滚动的那一块：留白 */
  content?: string;
  /** 最下面的一块：间隔、留白 */
  footer?: string;
};

export type DrawerProps = {
  /** 打开它的按钮，例如一个 IconButton。自己带开关，页面不用另外记是不是打开 */
  trigger?: ReactElement;
  /** 开关由外面管时传，和 onOpenChange 一起 */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultOpen?: boolean;
  /** 读屏念的名字，也用在关闭按钮上，例如“关闭菜单” */
  label?: string;
  /** 最上面的左边，例如标志。右边是关闭 */
  header?: ReactNode;
  /** 中间的内容，放不下时滚动。导航的入口用 DrawerMenu */
  children: ReactNode;
  /** 固定在最下面的，从上往下排，例如两个按钮 */
  footer?: ReactNode;
  /** 只在放不下横着的导航时用：窗口变到 1200 宽以上，自动收起 */
  narrowOnly?: boolean;
  classNames?: DrawerClassNames;
};

/** 和主题里的断点 ui-desktop 一致 */
const DESKTOP = "(width >= 75rem)";

/**
 * 抽屉 Drawer：手机上铺满整屏，平板起从右边滑出 375 宽。点了里面的链接自己收起。
 * 打开后焦点在里面循环，按 Esc 关闭，回到打开它的按钮
 */
export function Drawer({
  trigger,
  open: controlled,
  onOpenChange,
  defaultOpen = false,
  label = "菜单",
  header,
  children,
  footer,
  narrowOnly = false,
  classNames,
}: DrawerProps) {
  const [own, setOwn] = useState(defaultOpen);
  const open = controlled ?? own;
  const change = (next: boolean) => {
    setOwn(next);
    onOpenChange?.(next);
  };

  useEffect(() => {
    if (!open || !narrowOnly) return;
    const desktop = matchMedia(DESKTOP);
    const close = () => desktop.matches && change(false);
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, [open, narrowOnly, onOpenChange]);

  /** 站内跳转不刷新页面，点了链接要自己收起 */
  const closeOnLink = (event: MouseEvent) => {
    if (event.target instanceof Element && event.target.closest("a")) change(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={change}>
      {trigger && <Dialog.Trigger render={trigger} />}
      <Dialog.Portal>
        <Dialog.Backdrop
          className={cx(
            "fixed inset-0 z-50 hidden bg-ui-bg-overlay ui-tablet:block",
            drawerBackdropMotion,
          )}
        />
        <Dialog.Popup
          onClick={closeOnLink}
          className={mergeClasses(
            "fixed inset-y-0 right-0 z-50 flex w-full flex-col ground-ui-raised bg-ui-bg-raised outline-none ui-tablet:w-[375px] forced-colors:ui-tablet:border-l",
            drawerMotion,
            classNames?.panel,
          )}
        >
          <Dialog.Title className="sr-only">{label}</Dialog.Title>
          <div
            className={mergeClasses(
              "flex h-ui-header shrink-0 items-center px-4",
              classNames?.header,
            )}
          >
            {header}
            <Dialog.Close
              render={
                <IconButton
                  icon={<X />}
                  label={`关闭${label}`}
                  tooltip={false}
                  className="ml-auto"
                />
              }
            />
          </div>
          <div
            className={mergeClasses(
              "relative min-h-0 flex-1 scroll-py-2 overflow-y-auto px-2 py-2",
              classNames?.content,
            )}
          >
            {children}
          </div>
          {footer && (
            <div
              className={mergeClasses(
                "flex shrink-0 flex-col gap-3 px-4 pt-4 pb-[max(2rem,env(safe-area-inset-bottom))]",
                classNames?.footer,
              )}
            >
              {footer}
            </div>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** 在展开的一组里面 */
const NestedContext = createContext(false);

const row = cx(
  "flex w-full items-center rounded-ui-lg text-left transition-colors duration-ui-fast hover:bg-ui-bg-hover active:bg-ui-bg-pressed",
  focusInner,
);
// 上下的留白只有名字换行时才用得上，一行时高度不变
const top = cx(row, "min-h-14 gap-2 px-2 py-2 text-ui-xl font-ui-semibold");
const nested = cx(row, "min-h-12 py-2 pr-2 pl-5 text-ui-lg");

/** 高对比度下看不出品牌色，正在看的那一页描一圈边 */
const edge =
  "forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1";

export type DrawerMenuProps = {
  /** 一开始展开哪一组，写那一组的 label，另外写了 value 的写 value */
  defaultExpanded?: string;
  /** 放 DrawerItem、DrawerGroup */
  children: ReactNode;
};

/** 抽屉里的导航：一行一个入口，同时只展开一组 */
export const DrawerMenu = ({ defaultExpanded, children }: DrawerMenuProps) => (
  <nav aria-label="主导航">
    <Accordion.Root
      defaultValue={defaultExpanded === undefined ? [] : [defaultExpanded]}
      render={<ul className="flex flex-col gap-1" />}
    >
      {children}
    </Accordion.Root>
  </nav>
);

export type DrawerItemProps = Target & {
  /** 正在看的页面 */
  current?: boolean;
  children: ReactNode;
  /** 写在这一行上：高度、留白、字号 */
  className?: string;
};

/** 抽屉里的一行，放在 DrawerGroup 里时缩进、变小 */
export function DrawerItem({ current = false, children, className, ...target }: DrawerItemProps) {
  const inside = use(NestedContext);
  return (
    <li>
      <ActionTarget
        {...target}
        current={current ? "page" : undefined}
        className={mergeClasses(
          inside ? nested : top,
          current
            ? cx("text-ui-brand-text", inside && "font-ui-semibold", edge)
            : inside
              ? "text-ui-text-secondary"
              : "text-ui-text-primary",
          className,
        )}
      >
        {children}
      </ActionTarget>
    </li>
  );
}

export type DrawerGroupProps = {
  label: ReactNode;
  /** 给 DrawerMenu 的 defaultExpanded 认的，label 不是文字时写。不写就是 label */
  value?: string;
  /** 下一级，放 DrawerItem */
  children: ReactNode;
  /** 写在这一行上：高度、留白、字号 */
  className?: string;
};

/** 有下一级的一行，点了展开 */
export const DrawerGroup = ({
  label,
  value = typeof label === "string" ? label : undefined,
  children,
  className,
}: DrawerGroupProps) => (
  <Accordion.Item value={value} render={<li />}>
    <Accordion.Header>
      <Accordion.Trigger
        className={mergeClasses("group/entry", top, "text-ui-text-primary", className)}
      >
        <span className="flex-1">{label}</span>
        <ChevronDown
          size={20}
          className="shrink-0 text-ui-text-secondary group-data-panel-open/entry:rotate-180"
        />
      </Accordion.Trigger>
    </Accordion.Header>
    <Accordion.Panel className={accordionMotion}>
      <ul className="flex flex-col gap-1 pt-1">
        <NestedContext value={true}>{children}</NestedContext>
      </ul>
    </Accordion.Panel>
  </Accordion.Item>
);
