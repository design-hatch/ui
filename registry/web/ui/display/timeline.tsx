import type { ReactNode } from "react";
import { cx } from "@/components/ui/lib";
import { Tag, type TagTone } from "@/components/ui/tag";

export type TimelineItem = {
  /** 网址里的锚点，写了以后能直接链接到这一条，例如 /changelog#export */
  id?: string;
  /** 已经排好格式的日期，例如“12月18日”。要让搜索引擎读懂时传写好的 <time dateTime="2026-12-18"> */
  date: ReactNode;
  title: string;
  /** 是哪一类改动，例如“新功能”“改进” */
  tag?: { label: string; tone?: TagTone };
  /** 改了什么、对谁有用，也可以放列表和图片 */
  description?: ReactNode;
};

export type TimelineProps = {
  /** 从新到旧。修复类的合并成一条 */
  items: readonly TimelineItem[];
  /** 第一条是不是最新的，圆点会填成实心。翻到第二页时传 false */
  latest?: boolean;
  /** 第几级标题，按页面的层级传，样子不变 */
  level?: 2 | 3 | 4;
  /** 只用来排布 */
  className?: string;
};

/** 时间线 Timeline：更新日志和发展历程，最新的在最上面。手机上日期在标题上方 */
export function Timeline({ items, latest = true, level = 3, className }: TimelineProps) {
  if (items.length === 0) return null;
  const Title = `h${level}` as const;
  return (
    <ol className={className}>
      {items.map(({ id, date, title, tag, description }, index) => {
        const newest = latest && index === 0;
        return (
          <li
            key={id ?? index}
            id={id}
            className="group/item grid grid-cols-[1rem_minmax(0,1fr)] gap-x-4 ui-tablet:grid-cols-[7rem_1rem_minmax(0,1fr)] ui-tablet:gap-x-6"
          >
            <span
              aria-hidden
              className="row-span-2 flex flex-col items-center gap-1 pt-2 ui-tablet:col-start-2 ui-tablet:row-span-1 ui-tablet:row-start-1"
            >
              <span
                className={cx(
                  "size-3 shrink-0 rounded-ui-full",
                  newest
                    ? "bg-ui-border-selected forced-colors:bg-[Highlight]"
                    : "border-2 border-ui-border-strong bg-ui-bg-surface",
                )}
              />
              <span className="w-0.5 flex-1 bg-ui-border-default group-last/item:hidden forced-colors:bg-[CanvasText]" />
            </span>
            <div
              className={cx(
                "pt-0.5 pb-2.5 text-ui-md font-medium wrap-anywhere ui-tablet:col-start-1 ui-tablet:row-start-1 ui-tablet:py-1",
                newest ? "text-ui-text-primary" : "text-ui-text-secondary",
              )}
            >
              {date}
            </div>
            <div className="flex min-w-0 flex-col gap-2 pb-10 ui-tablet:col-start-3 ui-tablet:row-start-1 ui-tablet:gap-3 ui-tablet:pb-12">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <Title className="text-ui-xl leading-ui-snug font-bold wrap-anywhere text-ui-text-primary ui-tablet:text-ui-2xl">
                  {title}
                </Title>
                {tag && <Tag tone={tag.tone ?? "brand"}>{tag.label}</Tag>}
              </div>
              {description && (
                <div className="text-ui-lg leading-ui-relaxed wrap-anywhere text-ui-text-secondary">
                  {description}
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
