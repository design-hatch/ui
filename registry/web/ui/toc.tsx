"use client";

import { useEffect, useRef, useState } from "react";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { cx, focusInner } from "@/components/ui/lib";
import { jumpTo, stopAt } from "@/components/ui/page-jump";
import { useKeepInView } from "@/components/ui/use-keep-in-view";

export type TocItem = {
  /** 那一节标题的 id */
  id: string;
  label: string;
  /** 二级还是三级标题，更深的不列 */
  level?: 2 | 3;
};

export type TocProps = {
  /** 按正文里的顺序。少于 3 节时不显示 */
  items: readonly TocItem[];
  /**
   * side 固定在正文旁边，只在 1200 宽以上出现，外面的栏给它宽度，设计稿是 220。
   * inline 是正文开头的一个折叠块，只在窄屏出现
   */
  variant?: "side" | "inline";
  title?: string;
  /** 只用来排布，例如 w-55 shrink-0 */
  className?: string;
};

/** 页内目录 Toc：长文章的目录，跟着滚动标出正在看的一节 */
export function Toc({ items, variant = "side", title = "本页内容", className }: TocProps) {
  const current = useReading(items);
  const nav = useRef<HTMLElement>(null);
  useKeepInView(nav, "[aria-current]", current.id);
  if (items.length < 3) return null;

  const inline = variant === "inline";
  const list = (
    <ul className="flex flex-col">
      {items.map(({ id, label, level = 2 }) => {
        const reading = id === current.id;
        return (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={reading ? "location" : undefined}
              onClick={(event) => {
                if (jumpTo(event, id)) current.choose(id);
              }}
              className={cx(
                "relative flex items-center py-1 pr-3 text-ui-md transition-colors duration-ui-fast before:absolute before:inset-y-0 before:left-0",
                level === 3 ? "pl-6" : "pl-3",
                inline && "min-h-11",
                focusInner,
                reading
                  ? "font-semibold text-ui-brand-text before:w-0.5 before:bg-ui-border-selected"
                  : "text-ui-text-secondary before:w-px before:bg-ui-border-default hover:text-ui-text-primary",
              )}
            >
              {label}
            </a>
          </li>
        );
      })}
    </ul>
  );

  if (inline)
    return (
      <nav aria-label={title} className={cx("ui-desktop:hidden", className)}>
        <Accordion>
          <AccordionItem value="toc" title={title}>
            {list}
          </AccordionItem>
        </Accordion>
      </nav>
    );
  return (
    <nav
      ref={nav}
      aria-label={title}
      className={cx(
        "sticky top-24 flex max-h-[calc(100dvh-6rem)] flex-col gap-3 self-start overflow-y-auto overscroll-contain pb-6 motion-safe:scroll-smooth max-ui-desktop:hidden",
        className,
      )}
    >
      <p className="text-ui-md font-semibold text-ui-text-primary">{title}</p>
      {list}
    </nav>
  );
}

/** 标题离停下的位置还差这么多时，就算读到了 */
const NEAR = 16;

/** 正在看哪一节 */
function useReading(items: readonly TocItem[]) {
  const [id, setId] = useState(items[0]?.id);
  /** 点过一节以后先认这一节：靠近末尾的几节滚不到顶，按位置算会是别的。滚动停下、再滚起来时重新按位置算 */
  const chosen = useRef(false);

  const ids = items.map((item) => item.id).join("\n");
  useEffect(() => {
    const update = () => {
      if (chosen.current) return;
      const sections = ids.split("\n").flatMap((own) => document.getElementById(own) ?? []);
      const { scrollHeight, clientHeight } = document.documentElement;
      const atEnd = scrollY > 0 && scrollY + clientHeight >= scrollHeight - 1;
      const passed = sections.filter(
        (section) => section.getBoundingClientRect().top <= stopAt(section) + NEAR,
      );
      setId((atEnd ? sections.at(-1) : (passed.at(-1) ?? sections[0]))?.id);
    };
    const release = () => {
      chosen.current = false;
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    const stops = ["scrollend", "wheel", "touchmove", "pointerdown", "keydown"] as const;
    for (const name of stops) addEventListener(name, release, { passive: true });
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
      for (const name of stops) removeEventListener(name, release);
    };
  }, [ids]);

  return {
    id,
    choose: (next: string) => {
      setId(next);
      chosen.current = true;
    },
  };
}
