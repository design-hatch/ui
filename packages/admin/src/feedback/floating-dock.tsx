"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { useFocusReturn } from "@ui/base-web/focus-return";
import { ChevronDown, ChevronUp } from "lucide-react";
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  use,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { IconButton, type PlainIconButtonProps } from "../basic/icon-button.tsx";
import { cx, mergeClasses } from "../common/lib.ts";
import { expandMotion } from "../parts/transitions.ts";

export type FloatingDockProps = {
  /** 一个 FloatingPanel */
  children: ReactNode;
};

/** 批量操作栏露出来时，往上让开它：它高 48，再留 12 */
const avoidBar =
  "transition-[translate] duration-ui-normal ease-ui-standard motion-reduce:transition-none in-[body:has([role=toolbar][aria-label=批量操作]:not([inert]))]:-translate-y-15";

/**
 * 浮动停靠 FloatingDock：右下角、分页行上方的一块地方，浮在页面上面，不挡住下面的按钮，批量操作栏露出来时往上让开。
 * 放在应用最外层，换页面时里面的还在
 */
export const FloatingDock = ({ children }: FloatingDockProps) => (
  <div
    className={cx(
      "fixed right-6 bottom-[calc(--spacing(18)+env(safe-area-inset-bottom))] z-30 flex max-w-[calc(100vw-48px)] flex-col",
      "max-h-[calc(100dvh-(--spacing(24))-env(safe-area-inset-top)-env(safe-area-inset-bottom))]",
      // 面板关着时外框还占着地方，不能挡住下面的按钮
      "pointer-events-none *:pointer-events-auto",
      avoidBar,
    )}
  >
    {children}
  </div>
);

const PanelCollapsed = createContext(false);

export type FloatingPanelClassNames = {
  header?: string;
  /** 跟着收起的那一块 */
  content?: string;
};

export type FloatingPanelProps = ComponentProps<"section"> & {
  /** 读屏念的名称 */
  "aria-label": string;
  /** 关上以后还在页面里，只是看不见、点不到，里面的状态留着。一直在的不用传 */
  open?: boolean;
  /** 收起以后还露着的那一行，收起按钮用 FloatingPanelToggle。不能收起的不传，内容直接写在里面 */
  header?: ReactNode;
  /** 收成一行。不传时组件自己管 */
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  defaultCollapsed?: boolean;
  /** 从上往下排。窗口矮时，里面能滚动的那一块跟着变矮 */
  children?: ReactNode;
  classNames?: FloatingPanelClassNames;
};

/** Base UI 的 Root 会多画一层 div，这里只要它管状态 */
const noBox = ({ children }: { children?: ReactNode }) => <>{children}</>;

/** 浮在页面上的一块面板，放进 FloatingDock。没有遮罩，不拦着人做别的；关上时焦点回到进来之前的地方 */
export function FloatingPanel({
  open = true,
  header,
  collapsed: controlled,
  onCollapsedChange,
  defaultCollapsed = false,
  className,
  classNames = {},
  onFocus,
  ref,
  children,
  ...rest
}: FloatingPanelProps) {
  const box = useRef<HTMLElement>(null);
  useImperativeHandle(ref, () => box.current as HTMLElement, []);
  const focus = useFocusReturn(box, open);
  const [own, setOwn] = useState(defaultCollapsed);
  const collapsed = controlled ?? own;
  return (
    <section
      {...rest}
      ref={box}
      inert={!open}
      onFocus={(event) => {
        focus.onFocus(event);
        onFocus?.(event);
      }}
      className={mergeClasses(
        "flex w-93.5 max-w-full flex-col overflow-hidden rounded-ui-md bg-ui-bg-raised ground-ui-raised shadow-ui-lg transition-[opacity,translate,visibility] forced-colors:border",
        open
          ? "duration-ui-normal ease-ui-enter motion-safe:starting:translate-y-2 starting:opacity-0"
          : "invisible opacity-0 duration-ui-fast ease-ui-exit motion-safe:translate-y-2",
        className,
      )}
    >
      {header === undefined ? (
        children
      ) : (
        <PanelCollapsed value={collapsed}>
          <Collapsible.Root
            open={!collapsed}
            onOpenChange={(next) => {
              setOwn(!next);
              onCollapsedChange?.(!next);
            }}
            render={noBox}
          >
            <div
              className={mergeClasses(
                "flex h-ui-bar shrink-0 items-center gap-2 pr-2 pl-4",
                classNames.header,
              )}
            >
              {header}
            </div>
            <Collapsible.Panel
              className={mergeClasses("flex min-h-0 flex-col", expandMotion, classNames.content)}
            >
              {children}
            </Collapsible.Panel>
          </Collapsible.Root>
        </PanelCollapsed>
      )}
    </section>
  );
}

/** 收起和展开 FloatingPanel 的按钮，写在它的 header 里 */
export function FloatingPanelToggle(props: Partial<Omit<PlainIconButtonProps, "onClick">>) {
  const collapsed = use(PanelCollapsed);
  return (
    <Collapsible.Trigger
      render={
        <IconButton
          icon={collapsed ? ChevronUp : ChevronDown}
          label={collapsed ? "展开" : "收起"}
          size="sm"
          {...props}
        />
      }
    />
  );
}
