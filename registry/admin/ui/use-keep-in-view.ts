"use client";

import { type RefObject, useLayoutEffect, useRef } from "react";

/** 滚进来以后，旁边再露出一点，看得出还有别的 */
const PEEK = 24;

/**
 * 一条横着放不下时，把当前的一项滚进来。只滚这一条，不带着整个页面滚。
 * 平滑还是直接跳，看滚动的那一层有没有写 motion-safe:scroll-smooth；第一次总是直接到位
 */
export function useKeepInView(
  scroller: RefObject<HTMLElement | null>,
  /** 当前的一项用什么选择器找，例如 [aria-current] */
  selector: string,
  /** 变了就重新看一遍，一般是当前的 value */
  current: unknown,
) {
  const placed = useRef(false);
  useLayoutEffect(() => {
    const box = scroller.current;
    const item = box?.querySelector(selector);
    if (!box || !item) return;
    const outer = box.getBoundingClientRect();
    const inner = item.getBoundingClientRect();
    const before = inner.left - PEEK - outer.left;
    const after = inner.right + PEEK - outer.right;
    const left = before < 0 ? before : Math.max(after, 0);
    if (left !== 0) box.scrollBy({ left, behavior: placed.current ? "auto" : "instant" });
    placed.current = true;
  }, [scroller, selector, current]);
}
