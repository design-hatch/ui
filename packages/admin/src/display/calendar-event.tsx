"use client";

import { ActionTarget, type Target } from "../common/action-target.tsx";
import { cx, focusInner, layer, layerHover, mergeClasses } from "../common/lib.ts";

const TONES = {
  1: "bg-ui-chart-1",
  2: "bg-ui-chart-2",
  3: "bg-ui-chart-3",
  4: "bg-ui-chart-4",
} as const;

export type CalendarEventProps = Target & {
  /** line 是月视图里的一行；block 用在周视图和日视图，撑满外面给它的宽高 */
  type?: "line" | "block";
  /** 哪个日历的颜色。只用来区分日历，不表示状态 */
  tone?: keyof typeof TONES;
  title: string;
  /** 已经排好格式的时间：一行里写开始时间 10:00，周视图里写 10:00–11:30。全天的不写 */
  time?: string;
  /** 周视图里高度够才显示 */
  location?: string;
  /** 日历的名称，给读屏念：它分不出颜色 */
  calendar?: string;
  /** 只用来排布 */
  className?: string;
};

/** 日程块 CalendarEvent：有 href 是链接，有 onClick 是按钮 */
export function CalendarEvent({
  type = "line",
  tone = 1,
  title,
  time,
  location,
  calendar,
  className,
  ...target
}: CalendarEventProps) {
  const live = target.href !== undefined || !!target.onClick;
  const look = cx(
    "bg-ui-bg-page forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1",
    live && cx(layer, layerHover),
    focusInner,
  );
  // 画出来的会截断、会跟着高度收起几行，所以读屏念另外写的一份完整的
  const spoken = (
    <span className="sr-only">{[time, title, location, calendar].filter(Boolean).join("，")}</span>
  );
  if (type === "line")
    return (
      <div className={mergeClasses("@container relative min-w-0", className)}>
        <ActionTarget
          {...target}
          className={cx(
            "flex h-[22px] w-full min-w-0 items-center gap-1.5 rounded-ui-sm px-1.5 text-ui-xs",
            look,
          )}
        >
          {spoken}
          <span aria-hidden className="contents">
            <span
              className={cx(
                "h-3 w-[3px] shrink-0 rounded-ui-xs forced-colors:forced-color-adjust-none",
                TONES[tone],
              )}
            />
            {time && (
              // 格子很窄时先让出时间，标题要紧
              <span className="shrink-0 font-ui-number text-ui-text-secondary @max-[6rem]:hidden">
                {time}
              </span>
            )}
            <span className="min-w-0 truncate font-ui-medium text-ui-text-primary">{title}</span>
          </span>
        </ActionTarget>
      </div>
    );
  return (
    <div className={mergeClasses("relative size-full min-w-0 [container-type:size]", className)}>
      <ActionTarget
        {...target}
        className={cx("flex size-full overflow-hidden rounded-ui-md", look)}
      >
        {spoken}
        <span aria-hidden className="contents">
          <span
            className={cx("w-1 shrink-0 forced-colors:forced-color-adjust-none", TONES[tone])}
          />
          <span
            className={cx(
              "flex min-w-0 flex-1 flex-col gap-0.5 p-2 text-ui-xs text-ui-text-secondary",
              // 放不下三行，去掉地点；放不下两行，标题和时间排成一行，半小时的会也看得清
              "[@container(max-height:55px)]:py-1",
              "[@container(max-height:46px)]:flex-row [@container(max-height:46px)]:items-center [@container(max-height:46px)]:gap-1.5 [@container(max-height:46px)]:py-0",
            )}
          >
            <span className="min-w-0 truncate text-ui-sm font-ui-semibold text-ui-text-primary [@container(max-height:46px)]:text-ui-xs">
              {title}
            </span>
            {time && (
              // 又矮又窄时先让出时间，标题要紧；从什么时候开始，看它在哪一格也知道
              <span className="shrink-0 font-ui-number whitespace-nowrap [@container(max-height:46px)_and_(max-width:9rem)]:hidden">
                {time}
              </span>
            )}
            {location && (
              <span className="truncate [@container(max-height:74px)]:hidden">{location}</span>
            )}
          </span>
        </span>
      </ActionTarget>
    </div>
  );
}
