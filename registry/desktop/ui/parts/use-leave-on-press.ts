"use client";

import { type RefObject, useEffect } from "react";

/**
 * 写到一半直接去按别的地方时，先让输入框失去焦点，再轮到按的那里。给离开时才交出去的输入框用。
 * 画布和表格是按下就换选中的，等浏览器自己移走焦点就晚了：写的字会记到新选中的那个上。
 * box 是这个控件的外框，按里面的加减、箭头不算离开；它展开的面板写着 data-floating，也不算
 */
export function useLeaveOnPress(box: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const onPointerDown = ({ target }: PointerEvent) => {
      const own = box.current;
      const active = document.activeElement;
      if (!own || !(active instanceof HTMLElement) || !own.contains(active)) return;
      if (!(target instanceof Element) || own.contains(target)) return;
      const panel = target.closest("[data-floating]");
      // 自己就在这个面板里的，按面板里的别处一样算离开
      if (panel && !panel.contains(own)) return;
      active.blur();
    };
    window.addEventListener("pointerdown", onPointerDown, true);
    return () => window.removeEventListener("pointerdown", onPointerDown, true);
  }, [box]);
}
