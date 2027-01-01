"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { cx, focusEdge } from "@/components/ui/lib";

export type SideScrollerProps = {
  /** 读屏念的名称 */
  label: string;
  className?: string;
  children: ReactNode;
};

/**
 * 放得下就是普通的一块，放不下时能横向滚动。真的放不下才停一次 Tab，停住后用方向键滚。
 * 里面直接放块级的内容，例如 <table>：靠它们的大小变化判断还放不放得下
 */
export function SideScroller({ label, className, children }: SideScrollerProps) {
  const box = useRef<HTMLDivElement>(null);
  const [over, setOver] = useState(true);
  useEffect(() => {
    const own = box.current;
    if (!own) return;
    const observer = new ResizeObserver(() => setOver(needed(own)));
    observer.observe(own);
    for (const child of own.children) observer.observe(child);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={box}
      // 焦点走开以后重新看，刚才为它留着的就能去掉了
      onBlur={({ currentTarget }) => setOver(needed(currentTarget))}
      {...(over && { tabIndex: 0, role: "group", "aria-label": `${label}，可以横向滚动` })}
      className={cx("relative min-w-0 overflow-x-auto overscroll-x-contain", focusEdge, className)}
    >
      {children}
    </div>
  );
}

/** 要不要停一次 Tab：放不下，或者焦点正停在上面。这时去掉，焦点会掉回页面开头 */
const needed = (own: HTMLElement) =>
  own.scrollWidth > own.clientWidth || document.activeElement === own;
