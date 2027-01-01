"use client";

import { type RefObject, useEffect, useRef } from "react";

/**
 * 面板开着时，外面的 <fieldset> 变成禁用就收起来，之后恢复了也不自己弹出来。
 * 面板在 <fieldset> 外面，浏览器禁用不到它，不收就还能改。control 是点开它的那个原生控件
 */
export function useCloseOnLock(
  open: boolean,
  control: RefObject<HTMLElement | null>,
  close: () => void,
) {
  const latest = useRef(close);
  useEffect(() => {
    latest.current = close;
  });
  useEffect(() => {
    if (!open) return;
    const check = () => {
      if (control.current?.matches(":disabled")) latest.current();
    };
    const observer = new MutationObserver(check);
    let group = control.current?.closest("fieldset");
    while (group) {
      observer.observe(group, { attributeFilter: ["disabled"] });
      group = group.parentElement?.closest("fieldset");
    }
    check();
    return () => observer.disconnect();
  }, [open, control]);
}
