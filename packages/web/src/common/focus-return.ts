"use client";

import { type FocusEvent, type RefObject, useLayoutEffect, useRef } from "react";

const FOCUSABLE = "a[href], button, input, select, textarea, summary, [tabindex]";

/** 藏起来的、禁用的停不上去，停完看一眼最准 */
function land(element: HTMLElement) {
  element.focus();
  return document.activeElement === element;
}

function leave(box: HTMLElement, from: HTMLElement | null) {
  const { activeElement } = document;
  if (!activeElement || !box.contains(activeElement)) return;
  // 用鼠标、触摸关的不挪：停在别的按钮上看不出来，再按空格就误点了；停进输入框会弹出键盘
  if (!activeElement.matches(":focus-visible")) return;
  if (from?.isConnected && land(from)) return;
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
 * 整块会消失，例如点了关闭的横幅、Cookie 提示：用键盘关掉时，焦点回到进来之前的地方，没有就去后面第一个能停的，
 * 不会掉回页面开头。返回的事件写在外框上
 */
export function useFocusReturn(box: RefObject<HTMLElement | null>, open: boolean) {
  const from = useRef<HTMLElement | null>(null);
  // 收起时里面的按钮还在，要等 React 更新完再挪，不然又会被它放回按钮上
  useLayoutEffect(() => {
    if (!open && box.current) leave(box.current, from.current);
  }, [box, open]);
  // 项目在 onClose 里把整块拿掉
  useLayoutEffect(() => {
    const element = box.current;
    return () => {
      if (element) leave(element, from.current);
    };
  }, [box]);
  return {
    onFocus: ({ relatedTarget }: FocusEvent) => {
      if (relatedTarget instanceof HTMLElement && !box.current?.contains(relatedTarget))
        from.current = relatedTarget;
    },
  };
}
