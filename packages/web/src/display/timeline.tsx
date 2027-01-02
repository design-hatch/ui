import { Children, type ReactNode } from "react";
import { cx, mergeClasses } from "../common/lib.ts";

export type TimelineProps = {
  /** 几个 TimelineItem，从上往下排。一个都没有时什么都不显示 */
  children: ReactNode;
  /** 例如 max-w-200 */
  className?: string;
};

/** 时间线 Timeline：从上往下排的几步，左边一条线串起来。按时间排时最新的在最上面 */
export function Timeline({ children, className }: TimelineProps) {
  if (Children.toArray(children).length === 0) return null;
  return <ol className={className}>{children}</ol>;
}

export type TimelineItemProps = {
  /** 网址里的锚点，写了以后能直接链接到这一条，例如 /changelog#export */
  id?: string;
  /** 圆点的样子：hollow 是空心的，solid 是品牌色实心，用来标出最新的、当前的一条 */
  variant?: "hollow" | "solid";
  /** 代替圆点的东西，宽高 16 以内，例如一个 StatusIcon */
  leading?: ReactNode;
  /** 平板起单独占左边一列，手机上在内容上面，一般是日期。一组里要写就每一条都写，圆点才对得齐。要让搜索引擎读懂时写成 <time dateTime="2026-12-18"> */
  aside?: ReactNode;
  /** 这一条的内容，从上往下排。文字用说明的字样，标题自己写 */
  children: ReactNode;
  className?: string;
  classNames?: {
    /** 左边那一列：宽度、字号 */
    aside?: string;
    /** 放内容的那一块：间隔、和下一条离多远 */
    content?: string;
  };
};

/** 时间线项 TimelineItem：放进 Timeline。只管圆点、连线和左边一列，右边放什么由页面定 */
export function TimelineItem({
  id,
  variant = "hollow",
  leading,
  aside,
  children,
  className,
  classNames,
}: TimelineItemProps) {
  const solid = variant === "solid";
  const wide = Boolean(aside);
  return (
    <li
      id={id}
      className={mergeClasses(
        "group/item grid grid-cols-[1rem_minmax(0,1fr)] gap-x-4 ui-tablet:gap-x-6",
        wide && "ui-tablet:grid-cols-[7rem_1rem_minmax(0,1fr)]",
        className,
      )}
    >
      <span
        aria-hidden
        className={cx(
          "flex flex-col items-center gap-1 pt-2",
          wide && "row-span-2 ui-tablet:col-start-2 ui-tablet:row-span-1 ui-tablet:row-start-1",
        )}
      >
        {leading ?? (
          <span
            className={cx(
              "size-3 shrink-0 rounded-ui-full",
              solid
                ? "bg-ui-border-selected forced-colors:bg-[Highlight]"
                : "border-2 border-ui-border-strong bg-ui-bg-surface",
            )}
          />
        )}
        <span className="w-0.5 flex-1 bg-ui-border-default group-last/item:hidden forced-colors:bg-[CanvasText]" />
      </span>
      {wide && (
        <div
          className={mergeClasses(
            "pt-0.5 pb-2.5 text-ui-md font-ui-medium wrap-anywhere ui-tablet:col-start-1 ui-tablet:row-start-1 ui-tablet:py-1",
            solid ? "text-ui-text-primary" : "text-ui-text-secondary",
            classNames?.aside,
          )}
        >
          {aside}
        </div>
      )}
      <div
        className={mergeClasses(
          "flex min-w-0 flex-col gap-2 pb-10 text-ui-lg leading-ui-relaxed wrap-anywhere text-ui-text-secondary ui-tablet:gap-3 ui-tablet:pb-12",
          wide && "ui-tablet:col-start-3 ui-tablet:row-start-1",
          classNames?.content,
        )}
      >
        {children}
      </div>
    </li>
  );
}
