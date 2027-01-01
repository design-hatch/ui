"use client";

import { type RefObject, useEffect, useLayoutEffect, useRef } from "react";

/** 滚进来以后，旁边再露出一点，看得出还有别的 */
const PEEK = 24;

const NONE = Symbol();

/**
 * 放不下、要滚动的一列或一条里，把当前的一项滚进来。只滚这一块，不带着整个页面滚。
 * 平滑还是直接跳，看滚动的那一层有没有写 motion-safe:scroll-smooth；刚出现时总是直接到位。
 * 滚动的那一层要写 relative、sticky 这类定位，位置从它量起
 */
export function useKeepInView(
  scroller: RefObject<HTMLElement | null>,
  /** 当前的一项用什么选择器找，例如 [aria-current] */
  selector: string,
  /** 变了就重新看一遍 */
  current: unknown,
) {
  /** 已经滚到过的是哪一项 */
  const seen = useRef<unknown>(NONE);
  /** 从藏着变成看得见，还没滚过 */
  const fresh = useRef(true);
  /** 上一次要滚到哪里。同一个地方不重复滚，免得打断正在进行的平滑滚动 */
  const goal = useRef("");

  const place = () => {
    const box = scroller.current;
    const item = box?.querySelector<HTMLElement>(selector);
    if (!box || !item) return;
    // 藏着的量不出来，例如收起的侧边栏。等它出现再滚
    if (box.clientHeight === 0 || item.offsetHeight === 0) {
      fresh.current = true;
      return;
    }
    seen.current = current;
    const { left, top } = within(box, item);
    const to = {
      left: reach(left, item.offsetWidth, box.scrollLeft, box.clientWidth, box.scrollWidth),
      top: reach(top, item.offsetHeight, box.scrollTop, box.clientHeight, box.scrollHeight),
    };
    const next = `${to.left},${to.top}`;
    const moved = Math.abs(to.left - box.scrollLeft) >= 1 || Math.abs(to.top - box.scrollTop) >= 1;
    if (moved && next !== goal.current) {
      goal.current = next;
      box.scrollTo({ ...to, behavior: fresh.current ? "instant" : "auto" });
    }
    fresh.current = false;
  };

  // 每次渲染都看：当前项可能先换、过一会儿才出现
  useLayoutEffect(() => {
    if (Object.is(seen.current, current)) return;
    goal.current = "";
    place();
  });

  const latest = useRef(place);
  useEffect(() => {
    latest.current = place;
  });
  // 大小变了再看一遍：窗口拉宽后才出现，或者当前项在一组正在展开的里面。人自己滚过、点过以后就不再动它
  useEffect(() => {
    const box = scroller.current;
    if (!box) return;
    const observer = new ResizeObserver(() => latest.current());
    observer.observe(box);
    for (const child of box.children) observer.observe(child);
    const stop = () => observer.disconnect();
    // 自己画的滚动条在滚动的那一层旁边，拖它、点它的轨道也算
    const area = box.parentElement ?? box;
    const gestures = ["wheel", "touchmove", "pointerdown", "keydown"] as const;
    for (const name of gestures) area.addEventListener(name, stop, { passive: true });
    return () => {
      observer.disconnect();
      for (const name of gestures) area.removeEventListener(name, stop);
    };
  }, [scroller, current]);
}

/** 离滚动的那一层开头多远。不用 getBoundingClientRect：弹层还在放大时，它量到的是缩小了的 */
function within(box: HTMLElement, item: HTMLElement) {
  let left = 0;
  let top = 0;
  for (let at: Element | null = item; at instanceof HTMLElement && at !== box;) {
    left += at.offsetLeft;
    top += at.offsetTop;
    at = at.offsetParent;
  }
  return { left, top };
}

/** 要滚到哪里才看得见，已经看得见时就是现在的位置 */
function reach(start: number, size: number, from: number, view: number, whole: number) {
  // 很矮、很窄时先保证这一项露全，余下的再分给两边
  const peek = Math.min(PEEK, Math.max((view - size) / 2, 0));
  const before = start - peek;
  const after = start + size + peek - view;
  const to = before < from ? before : Math.max(after, from);
  return Math.min(Math.max(to, 0), whole - view);
}
