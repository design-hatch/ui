"use client";

import { type RefObject, useLayoutEffect, useRef } from "react";

/** 滚进来以后，旁边再露出一点，看得出还有别的 */
const PEEK = 48;

const NONE = Symbol();

/**
 * 放不下、要滚动的一列或一条里，把当前的一项滚进来。只滚这一块，不带着整个页面滚。
 * 平滑还是直接跳，看滚动的那一层有没有写 motion-safe:scroll-smooth；第一次总是直接到位
 */
export function useKeepInView(
  scroller: RefObject<HTMLElement | null>,
  /** 当前的一项用什么选择器找，例如 [aria-current] */
  selector: string,
  /** 变了就重新看一遍 */
  current: unknown,
) {
  const placed = useRef(false);
  /** 已经滚到过的是哪一项 */
  const seen = useRef<unknown>(NONE);
  // 每次渲染都看：当前项可能先换、过一会儿才出现
  useLayoutEffect(() => {
    if (Object.is(seen.current, current)) return;
    const box = scroller.current;
    const item = box?.querySelector(selector);
    if (!box || !item) return;
    seen.current = current;
    const outer = box.getBoundingClientRect();
    const inner = item.getBoundingClientRect();
    const left = shift(inner.left, inner.right, outer.left, outer.right);
    const top = shift(inner.top, inner.bottom, outer.top, outer.bottom);
    if (left !== 0 || top !== 0)
      box.scrollBy({ left, top, behavior: placed.current ? "auto" : "instant" });
    placed.current = true;
  });
}

/** 要滚多远才看得见，已经看得见时是 0 */
function shift(start: number, end: number, outerStart: number, outerEnd: number) {
  const before = start - PEEK - outerStart;
  return before < 0 ? before : Math.max(end + PEEK - outerEnd, 0);
}
