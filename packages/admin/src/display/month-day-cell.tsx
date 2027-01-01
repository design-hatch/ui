"use client";

import { Children, isValidElement, type ReactNode } from "react";
import { stretched } from "../common/action-target.tsx";
import { cx, focusInner, layer, layerHover, mergeClasses } from "../common/lib.ts";

export type MonthDayCellProps = {
  /** 哪一天，按本地时区的年月日算 */
  date: Date;
  today?: boolean;
  /** 上个月和下个月露出来的那几天 */
  outside?: boolean;
  /** 最多放几行，默认 3，正好放满 120 高。放不下时最后一行换成“还有 N 项” */
  maxLines?: number;
  /** 点了“还有 N 项”：打开这一天的全部日程 */
  onMore?: () => void;
  /** 点了日期或者空着的地方：在这一天新建。不传就只能看 */
  onAdd?: () => void;
  /** 这一天的全部日程，直接写一组 CalendarEvent，不要再包一层 */
  children?: ReactNode;
  /** 只用来排布 */
  className?: string;
};

/**
 * 月视图日期格 MonthDayCell：右边和下边各有一条线，拼成一个月时，由外面补上左边和上边的。
 * 自己是表格里的一格，外面的一周要写 role="row"，整个月写 role="table"
 */
export function MonthDayCell({
  date,
  today = false,
  outside = false,
  maxLines = 3,
  onMore,
  onAdd,
  children,
  className,
}: MonthDayCellProps) {
  const events = Children.toArray(children);
  const shown = events.length > maxLines ? events.slice(0, maxLines - 1) : events;
  const hidden = events.length - shown.length;
  const day = `${date.getMonth() + 1}月${date.getDate()}日`;
  const circle = cx(
    "flex size-6 shrink-0 items-center justify-center rounded-ui-full font-ui-number text-ui-sm",
    today
      ? "bg-ui-brand-solid font-ui-semibold text-ui-brand-on-solid forced-colors:border"
      : outside
        ? "text-ui-text-tertiary"
        : "text-ui-text-primary",
  );
  return (
    <div
      role="cell"
      aria-current={today ? "date" : undefined}
      className={mergeClasses(
        "relative flex min-h-30 min-w-0 flex-col gap-1 border-r border-b border-ui-border-subtle p-2",
        outside ? "bg-ui-bg-page" : "bg-ui-bg-surface",
        className,
      )}
    >
      {onAdd ? (
        <button
          type="button"
          aria-label={`在${day}新建`}
          onClick={() => onAdd()}
          className={cx(
            circle,
            "transition-colors duration-ui-fast",
            today
              ? "hover:bg-ui-brand-solid-hover active:bg-ui-brand-solid-pressed"
              : "hover:bg-ui-bg-hover active:bg-ui-bg-pressed",
            stretched,
            "focus-visible:after:-outline-offset-2",
          )}
        >
          {date.getDate()}
        </button>
      ) : (
        <span aria-hidden className={circle}>
          {date.getDate()}
        </span>
      )}
      <span className="sr-only">
        {day}，{events.length > 0 ? `${events.length} 项日程` : "没有日程"}
      </span>
      {events.length > 0 && (
        // 浮在能点的日期上面
        <ul className="relative flex min-w-0 flex-col gap-0.5">
          {shown.map((event, index) => (
            <li key={isValidElement(event) ? event.key : index} className="min-w-0">
              {event}
            </li>
          ))}
          {hidden > 0 && (
            <li>
              <button
                type="button"
                onClick={() => onMore?.()}
                className={cx(
                  "flex h-[22px] w-full items-center rounded-ui-sm px-1.5 text-left text-ui-xs text-ui-text-secondary",
                  layer,
                  layerHover,
                  focusInner,
                )}
              >
                <span className="sr-only">{day}</span>
                <span className="truncate">还有 {hidden} 项</span>
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
