import type { MouseEvent } from "react";
import { flushSync } from "react-dom";

/** 平滑滚到页面的某个位置，打开“减弱动态效果”时直接到位 */
export function scrollPage(top: number) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top, behavior: still ? "instant" : "smooth" });
}

/**
 * 跳到这一节以后，标题停在离窗口顶部多远的地方，不被固定的顶部导航挡住。
 * 项目在 html 上写了 scroll-padding-top（或给标题写了 scroll-margin-top）就用它，
 * 都没写时按顶部导航的高度再让开 24
 */
export function stopAt(section: Element): number {
  const own =
    pixels(getComputedStyle(document.documentElement).scrollPaddingTop) +
    pixels(getComputedStyle(section).scrollMarginTop);
  if (own > 0) return own;
  const name = matchMedia("(width >= 48rem)").matches
    ? "--height-ui-header-lg"
    : "--height-ui-header";
  return length(getComputedStyle(document.documentElement).getPropertyValue(name)) + 24;
}

/** 变量里写的是原文，rem 要自己换算 */
const length = (value: string) =>
  value.trim().endsWith("rem")
    ? pixels(value) * pixels(getComputedStyle(document.documentElement).fontSize)
    : pixels(value);

/** auto 算 0 */
const pixels = (length: string) => Number.parseFloat(length) || 0;

/**
 * 点了页内的链接，滚到 id 对应的一节，网址和焦点一起过去。在收起的折叠面板、没选中的标签页里时先打开它。
 * 按住 ⌘ 点开新标签页这类，还有找不到那一节时，照浏览器的来，返回 false
 */
export function jumpTo(event: MouseEvent, id: string): boolean {
  const { button, metaKey, ctrlKey, shiftKey, altKey, defaultPrevented } = event;
  if (defaultPrevented || button !== 0 || metaKey || ctrlKey || shiftKey || altKey) return false;
  const section = document.getElementById(id);
  if (!section || !reveal(section)) return false;
  event.preventDefault();
  const gap = stopAt(section);
  // 有的路由看到网址变了会自己再滚一次，把要让开的写在标题上，它也停在同一处
  if (!pixels(getComputedStyle(document.documentElement).scrollPaddingTop))
    section.style.scrollMarginTop = `${gap}px`;
  const hash = `#${encodeURIComponent(id)}`;
  if (location.hash !== hash) history.pushState(null, "", hash);
  scrollPage(section.getBoundingClientRect().top + scrollY - gap);
  // 接着按 Tab 时从这一节往下走，读屏也从这里念
  if (!section.hasAttribute("tabindex")) section.tabIndex = -1;
  section.focus({ preventScroll: true });
  return true;
}

/**
 * 藏在 hidden="until-found" 里的，照页内查找的办法告诉它“这里要看”，它自己打开。
 * 不交给浏览器：标签页要等 React 更新完才换内容，浏览器那时已经滚过了，会停错地方。打不开时返回 false
 */
function reveal(section: Element): boolean {
  const closed: Element[] = [];
  for (let at = section.closest(HIDDEN); at; at = at.parentElement?.closest(HIDDEN) ?? null)
    closed.unshift(at);
  for (const panel of closed)
    flushSync(() => panel.dispatchEvent(new Event("beforematch", { bubbles: true })));
  return !section.closest("[hidden]");
}

const HIDDEN = '[hidden="until-found"]';
