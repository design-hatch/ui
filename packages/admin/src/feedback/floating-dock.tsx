"use client";

import { type ReactNode, useRef } from "react";
import { useFocusReturn } from "../common/focus-return.ts";
import { cx, mergeClasses } from "../common/lib.ts";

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

export type FloatingPanelProps = {
  /** 关上以后还在页面里，只是看不见、点不到，里面的状态留着 */
  open: boolean;
  /** 读屏念的名称 */
  label: string;
  /** 从上往下排。窗口矮时，里面能滚动的那一块跟着变矮 */
  children: ReactNode;
  className?: string;
};

/** 浮在页面上的一块面板，放进 FloatingDock。没有遮罩，不拦着人做别的；关上时焦点回到进来之前的地方 */
export function FloatingPanel({ open, label, children, className }: FloatingPanelProps) {
  const box = useRef<HTMLElement>(null);
  const back = useFocusReturn(box, open);
  return (
    <section
      ref={box}
      {...back}
      aria-label={label}
      inert={!open}
      className={mergeClasses(
        "flex w-93.5 max-w-full flex-col overflow-hidden rounded-ui-md bg-ui-bg-raised ground-ui-raised shadow-ui-lg transition-[opacity,translate,visibility] forced-colors:border",
        open
          ? "duration-ui-normal ease-ui-enter motion-safe:starting:translate-y-2 starting:opacity-0"
          : "invisible opacity-0 duration-ui-fast ease-ui-exit motion-safe:translate-y-2",
        className,
      )}
    >
      {children}
    </section>
  );
}
