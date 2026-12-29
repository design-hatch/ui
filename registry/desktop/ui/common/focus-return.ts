"use client";

import { type FocusEvent, type RefObject, useLayoutEffect, useRef } from "react";

// 按钮点完会跟着消失时，安排焦点去哪里。不管的话，键盘用户会回到窗口开头

const FOCUSABLE = "a[href], button, input, select, textarea, summary, [tabindex]";

/** 藏起来的、禁用的停不上去，停完看一眼最准 */
function land(element: HTMLElement) {
  element.focus();
  return document.activeElement === element;
}

const LISTS = "[role=grid], [role=listbox], [role=tree]";

/** 里面第一张列表、表格或树现在能用 Tab 停上去的那一行；一行都没有时是列表自己。没有列表时是 null */
export function tabStopIn(box: Element | null | undefined): HTMLElement | null {
  const list = box?.matches(LISTS) ? box : box?.querySelector(LISTS);
  if (!list) return null;
  const stop = '[tabindex="0"]';
  return (
    list.querySelector<HTMLElement>(`[data-key]${stop}`) ??
    (list.matches(stop) ? (list as HTMLElement) : null)
  );
}

/**
 * 记下一个地方，过一会儿回去，回得去时是 true。它已经不在时，例如搜索时换掉的那一行，
 * 回到原来那张列表现在能停的一行
 */
export function rememberPlace(element: HTMLElement): () => boolean {
  const around: Element[] = [];
  for (let box = element.closest(LISTS); box; box = box.matches("main") ? null : box.parentElement)
    around.push(box);
  return () => {
    if (element.isConnected && land(element)) return true;
    const stop = tabStopIn(around.find(({ isConnected }) => isConnected));
    return stop !== null && land(stop);
  };
}

/** 焦点在这一块里时，先看好该去哪里，返回真的去。拿掉以后就看不出谁在它前面、谁在后面了 */
function planLeave(box: HTMLElement, back?: () => boolean): (() => void) | undefined {
  const { activeElement } = document;
  if (!activeElement || !box.contains(activeElement)) return;
  // 用鼠标关的，又不知道从哪来，就不挪：停在别的按钮上看不出来，再按空格就误点了
  if (!activeElement.matches(":focus-visible")) return () => back?.();
  const others = [...document.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (element) => element.tabIndex >= 0 && !box.contains(element),
  );
  const at = others.findIndex(
    (element) => box.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING,
  );
  const before = at < 0 ? others : others.slice(0, at);
  // 先找后面的，后面没有再往前找
  const near = [...others.slice(before.length), ...before.reverse()];
  return () => {
    if (!back?.()) near.some(land);
  };
}

/**
 * 整块会消失，例如点了关闭的横幅、传输面板：焦点回到进来之前的地方，例如正在写的正文；
 * 那里也没了时，例如归档的那一行，回到原来那张列表；不知道从哪来的，用键盘的停到后面第一个能停的。
 * open 变成 false，或者整块从页面上拿掉时，焦点还在里面才动。返回的事件写在外框上
 */
export function useFocusReturn(box: RefObject<HTMLElement | null>, open = true) {
  const back = useRef<() => boolean>(undefined);
  // 收起时里面的按钮还在，要等 React 更新完再挪，不然又会被它放回按钮上
  useLayoutEffect(() => {
    if (!open && box.current) planLeave(box.current, back.current)?.();
  }, [box, open]);
  // 整块被拿掉
  useLayoutEffect(() => {
    const element = box.current;
    return () => {
      const go = element && planLeave(element, back.current);
      // 等这一次都更新完：原来的地方可能也跟着没了。开发时的严格模式会空走一遍，那一块其实还在
      if (go)
        queueMicrotask(() => {
          if (!element.isConnected && document.activeElement === document.body) go();
        });
    };
  }, [box]);
  return {
    onFocus: ({ relatedTarget }: FocusEvent) => {
      // 从确认框、菜单回来，或者里面的按钮刚消失时，没有 relatedTarget，不能把原来记的冲掉
      if (relatedTarget instanceof HTMLElement && !box.current?.contains(relatedTarget))
        back.current = rememberPlace(relatedTarget);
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
