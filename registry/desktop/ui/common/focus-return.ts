"use client";

import { type FocusEvent, type RefObject, useLayoutEffect, useRef } from "react";

// 按钮点完会跟着消失时，安排焦点去哪里。不管的话，键盘用户会回到窗口开头

const FOCUSABLE = "a[href], button, input, select, textarea, summary, [tabindex]";

/** 藏起来的、禁用的停不上去，停完看一眼最准 */
function land(element: HTMLElement) {
  element.focus();
  return document.activeElement === element;
}

function leave(box: HTMLElement, from: HTMLElement | null) {
  const { activeElement } = document;
  if (!activeElement || !box.contains(activeElement)) return;
  if (from?.isConnected && !box.contains(from) && land(from)) return;
  // 用鼠标关的，又不知道从哪来，就不挪：停在别的按钮上看不出来，再按空格就误点了
  if (!activeElement.matches(":focus-visible")) return;
  const others = [...document.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (element) => element.tabIndex >= 0 && !box.contains(element),
  );
  const isAfter = (element: HTMLElement) =>
    box.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING;
  // 先找后面的，后面没有再往前找
  if (!others.filter(isAfter).some(land))
    others
      .filter((element) => !isAfter(element))
      .reverse()
      .some(land);
}

/**
 * 整块会消失，例如点了关闭的横幅、传输面板：焦点回到进来之前的地方，例如正在写的正文；
 * 那里已经不在时，用键盘的停到后面第一个能停的。
 * open 变成 false，或者整块从页面上拿掉时，焦点还在里面才动。返回的事件写在外框上
 */
export function useFocusReturn(box: RefObject<HTMLElement | null>, open = true) {
  const from = useRef<HTMLElement | null>(null);
  // 收起时里面的按钮还在，要等 React 更新完再挪，不然又会被它放回按钮上
  useLayoutEffect(() => {
    if (!open && box.current) leave(box.current, from.current);
  }, [box, open]);
  // 整块被拿掉
  useLayoutEffect(() => {
    const element = box.current;
    return () => {
      if (element) leave(element, from.current);
    };
  }, [box]);
  return {
    onFocus: ({ relatedTarget }: FocusEvent) => {
      // 从确认框、菜单回来，或者里面的按钮刚消失时，没有 relatedTarget，不能把原来记的冲掉
      if (relatedTarget instanceof HTMLElement && !box.current?.contains(relatedTarget))
        from.current = relatedTarget;
    },
  };
}

/**
 * 整块还在，里面的按钮消失，例如处理完的“同意”和“拒绝”、收进“更多”的工具：焦点留在这一块里，放到 fallback 上。
 * 返回的两个事件写在外框上
 */
export function useFocusKeep(
  box: RefObject<HTMLElement | null>,
  fallback: () => HTMLElement | null | undefined,
) {
  const inside = useRef(false);
  // 每次画完都看一眼：焦点原来在里面，现在哪里都不在，就是刚才那个按钮没了
  useLayoutEffect(() => {
    // 整块收起时，焦点是跟着一起离开的，收不到 onBlur
    if (box.current?.inert) inside.current = false;
    if (!inside.current || document.activeElement !== document.body) return;
    fallback()?.focus();
  });
  return {
    onFocus: () => {
      inside.current = true;
    },
    onBlur: ({ relatedTarget }: FocusEvent) => {
      // 切到别的应用时焦点其实还在原处，回来就恢复，不算离开
      if (!document.hasFocus()) return;
      inside.current = relatedTarget instanceof Node && !!box.current?.contains(relatedTarget);
    },
  };
}
