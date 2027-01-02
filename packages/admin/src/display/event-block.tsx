"use client";

import { Fragment, type ReactNode } from "react";
import { ActionTarget, type Target } from "../common/action-target.tsx";
import { cx, focusInner, layer, layerHover, mergeClasses } from "../common/lib.ts";

const TONES = {
  1: "bg-ui-chart-1",
  2: "bg-ui-chart-2",
  3: "bg-ui-chart-3",
  4: "bg-ui-chart-4",
} as const;

export type EventBlockProps = Target & {
  /** line 是占一行的，例如月历里；block 是占一块的，撑满外面给它的宽高，例如周视图里 */
  variant?: "line" | "block";
  /** 左边色条的颜色，只用来分类，例如是哪个日历，不表示状态 */
  tone?: keyof typeof TONES;
  title: ReactNode;
  /** 排好格式的几个字，一般是时间：line 写在标题前面，例如 10:00；block 写在标题下面。太窄时先让出它 */
  description?: ReactNode;
  /** block 的第三行，例如地点。高度够才显示 */
  children?: ReactNode;
  /** tone 代表什么，例如日历的名称，给读屏念：它分不出颜色 */
  toneLabel?: string;
  className?: string;
  classNames?: { title?: string; description?: string; content?: string };
};

/** 日程块 EventBlock：日历上的一件事。矮了、窄了自己少写几行。有 href 是链接，有 onClick 是按钮 */
export function EventBlock({
  variant = "line",
  tone = 1,
  title,
  description,
  children,
  toneLabel,
  className,
  classNames,
  ...target
}: EventBlockProps) {
  const live = target.href !== undefined || !!target.onClick;
  const look = cx(
    "bg-ui-bg-page forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1",
    live && cx(layer, layerHover),
    focusInner,
  );
  // 画出来的会截断、会跟着高度收起几行，所以读屏念另外写的一份完整的
  const spoken = (
    <span className="sr-only">
      {[description, title, children, toneLabel].filter(Boolean).map((part, index) => (
        <Fragment key={index}>
          {index > 0 && "，"}
          {part}
        </Fragment>
      ))}
    </span>
  );
  if (variant === "line")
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
            {description && (
              // 格子很窄时先让出它，标题要紧
              <span
                className={mergeClasses(
                  "shrink-0 font-ui-number text-ui-text-secondary @max-[6rem]:hidden",
                  classNames?.description,
                )}
              >
                {description}
              </span>
            )}
            <span
              className={mergeClasses(
                "min-w-0 truncate font-ui-medium text-ui-text-primary",
                classNames?.title,
              )}
            >
              {title}
            </span>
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
            className={mergeClasses(
              "flex min-w-0 flex-1 flex-col gap-0.5 p-2 text-ui-xs text-ui-text-secondary",
              // 放不下三行，去掉地点；放不下两行，标题和时间排成一行，半小时的会也看得清
              "[@container(max-height:55px)]:py-1",
              "[@container(max-height:46px)]:flex-row [@container(max-height:46px)]:items-center [@container(max-height:46px)]:gap-1.5 [@container(max-height:46px)]:py-0",
              classNames?.content,
            )}
          >
            <span
              className={mergeClasses(
                "min-w-0 truncate text-ui-sm font-ui-semibold text-ui-text-primary [@container(max-height:46px)]:text-ui-xs",
                classNames?.title,
              )}
            >
              {title}
            </span>
            {description && (
              // 又矮又窄时先让出它，标题要紧；从什么时候开始，看它在哪一格也知道
              <span
                className={mergeClasses(
                  "shrink-0 font-ui-number whitespace-nowrap [@container(max-height:46px)_and_(max-width:9rem)]:hidden",
                  classNames?.description,
                )}
              >
                {description}
              </span>
            )}
            {children && (
              <span className="truncate [@container(max-height:74px)]:hidden">{children}</span>
            )}
          </span>
        </span>
      </ActionTarget>
    </div>
  );
}
