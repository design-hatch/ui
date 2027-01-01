"use client";

import { useRef } from "react";
import { Accordion, AccordionItem } from "../display/accordion.tsx";
import { cx, focusInner } from "../common/lib.ts";
import { jumpTo } from "../parts/page-jump.ts";
import { useKeepInView } from "../parts/use-keep-in-view.ts";
import { useReading } from "../parts/use-reading.ts";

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
  const current = useReading(items.map(({ id }) => id));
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
                  ? "font-ui-semibold text-ui-brand-text before:w-0.5 before:bg-ui-border-selected forced-colors:before:bg-[Highlight]"
                  : "text-ui-text-secondary before:w-px before:bg-ui-border-default hover:text-ui-text-primary forced-colors:before:bg-[CanvasText]",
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
        "sticky top-[calc(var(--height-ui-header-lg)+1.5rem)] flex max-h-[calc(100dvh-var(--height-ui-header-lg)-1.5rem)] flex-col gap-3 self-start overflow-y-auto pb-6 motion-safe:scroll-smooth max-ui-desktop:hidden",
        className,
      )}
    >
      <p className="text-ui-md font-ui-semibold text-ui-text-primary">{title}</p>
      {list}
    </nav>
  );
}
