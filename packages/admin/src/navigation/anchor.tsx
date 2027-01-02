"use client";

import { type RefObject, useEffect, useRef, useState } from "react";
import { cx, focusInner, mergeClasses } from "../common/lib.ts";

export type AnchorItem = {
  /** 那一节元素的 id */
  id: string;
  label: string;
};

export type AnchorProps = {
  /** 按页面里的顺序。少于 4 节时不用它 */
  items: readonly AnchorItem[];
  /** 滚动的容器。不传时是整个窗口 */
  container?: RefObject<HTMLElement | null>;
  /** 滚过去后，那一节离容器顶部多远。顶部有固定的条时，写上它的高度 */
  offset?: number;
  /** 读屏念的名称 */
  label?: string;
  className?: string;
};

/** 离顶部还差这么多时，就算到了这一节 */
const NEAR = 16;

/** 锚点 Anchor：长表单和长详情右侧的目录，跟着滚动标出当前一节。外面写 sticky，让它停住 */
export function Anchor({
  items,
  container,
  offset = 0,
  label = "本页目录",
  className,
}: AnchorProps) {
  const [current, setCurrent] = useState<string | undefined>(items[0]?.id);
  /** 点过一节以后先认这一节：靠近末尾的几节滚不到顶，位置算出来会是别的。用户自己滚动后再按位置算 */
  const chosen = useRef(false);

  const ids = items.map(({ id }) => id).join();
  useEffect(() => {
    const box = container?.current;
    const update = () => {
      if (chosen.current) return;
      const sections = ids.split(",").flatMap((id) => document.getElementById(id) ?? []);
      const top = box?.getBoundingClientRect().top ?? 0;
      const { scrollTop, scrollHeight, clientHeight } = box ?? document.documentElement;
      const atEnd = scrollTop > 0 && scrollTop + clientHeight >= scrollHeight - 1;
      const passed = sections.filter(
        (section) => section.getBoundingClientRect().top - top <= offset + NEAR,
      );
      setCurrent((atEnd ? sections.at(-1) : (passed.at(-1) ?? sections[0]))?.id);
    };
    const release = () => {
      chosen.current = false;
    };
    const target = box ?? window;
    update();
    target.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const gestures = ["wheel", "touchmove", "pointerdown", "keydown"] as const;
    for (const name of gestures) target.addEventListener(name, release, { passive: true });
    return () => {
      target.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      for (const name of gestures) target.removeEventListener(name, release);
    };
  }, [container, ids, offset]);

  const go = (id: string) => {
    const section = document.getElementById(id);
    if (!section) return;
    const box = container?.current;
    const top = section.getBoundingClientRect().top - (box?.getBoundingClientRect().top ?? 0);
    (box ?? window).scrollBy({
      top: top - offset,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
    setCurrent(id);
    chosen.current = true;
    // 接着按 Tab 时从这一节往下走
    if (!section.hasAttribute("tabindex")) section.tabIndex = -1;
    section.focus({ preventScroll: true });
  };

  return (
    <nav
      aria-label={label}
      className={mergeClasses(
        "relative flex w-40 flex-col before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-ui-border-default forced-colors:before:bg-[CanvasText]",
        className,
      )}
    >
      {items.map(({ id, label: text }) => {
        const selected = id === current;
        return (
          <a
            key={id}
            href={`#${id}`}
            aria-current={selected ? "location" : undefined}
            onClick={(event) => {
              // 按住 ⌘ 点开新窗口这类，照浏览器的来
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              go(id);
            }}
            className={cx(
              "relative flex h-8 shrink-0 items-center px-3 text-ui-sm transition-colors duration-ui-fast",
              focusInner,
              selected
                ? "font-ui-medium text-ui-brand-text before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-ui-border-selected forced-colors:before:bg-[Highlight]"
                : "text-ui-text-secondary hover:text-ui-text-primary",
            )}
          >
            <span className="truncate">{text}</span>
          </a>
        );
      })}
    </nav>
  );
}
