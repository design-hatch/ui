"use client";

import { type RefObject, useLayoutEffect, useRef } from "react";

// 按钮点完会跟着消失时，安排焦点去哪里。不管的话，键盘用户会回到页面开头

/**
 * 整块会消失，例如点了关闭的横幅、任务进度：焦点回到进来之前的地方。
 * open 变成 false，或者整块从页面上拿掉时，焦点还在里面才动
 */
export function useFocusReturn(box: RefObject<HTMLElement | null>, open = true) {
  const from = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    const element = box.current;
    if (!open || !element) return;
    return () => {
      if (!element.contains(document.activeElement)) return;
      from.current?.focus();
    };
  }, [box, open]);
  return {
    onFocus: ({ relatedTarget }: { relatedTarget: EventTarget | null }) => {
      // 从确认框、菜单回来，或者里面的按钮刚消失时，没有 relatedTarget，不能把原来记的冲掉
      if (relatedTarget instanceof HTMLElement && !box.current?.contains(relatedTarget))
        from.current = relatedTarget;
    },
  };
}

/**
 * 整块还在，里面的按钮消失，例如处理完的“同意”和“拒绝”：焦点留在这一块里，放到 fallback 上。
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
    if (box.current?.closest("[inert]")) inside.current = false;
    if (!inside.current || document.activeElement !== document.body) return;
    fallback()?.focus();
  });
  return {
    onFocus: () => {
      inside.current = true;
    },
    onBlur: ({ relatedTarget }: { relatedTarget: EventTarget | null }) => {
      inside.current = relatedTarget instanceof Node && !!box.current?.contains(relatedTarget);
    },
  };
}

/**
 * 一排 li 里，按钮点完会跟着消失：删掉一个、放满以后“添加”没有了、做完以后按钮换了一批。
 * 焦点放到原来位置的那一项上，那里没有了就往前一个，都没有就放到外框上，所以每个 li 和外框都要写 tabIndex={-1}。
 * 不直接放到下一个按钮上：回车多按一下，就会删掉后面的
 */
export function useItemFocus(box: RefObject<HTMLElement | null>) {
  const at = useRef(0);
  const items = () => Array.from(box.current?.querySelectorAll("li") ?? []);
  const keep = useFocusKeep(box, () => {
    const list = items();
    return list[Math.min(at.current, list.length - 1)] ?? box.current;
  });
  return {
    ...keep,
    onFocus: ({ target }: { target: EventTarget }) => {
      const item = (target as Element).closest("li");
      if (item) at.current = Math.max(0, items().indexOf(item));
      keep.onFocus();
    },
  };
}
