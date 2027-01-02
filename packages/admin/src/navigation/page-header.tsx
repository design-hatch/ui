"use client";

import { createContext, type ReactNode, use } from "react";
import { cx, mergeClasses } from "../common/lib.ts";

export type PageHeaderProps = {
  /** 标题左边，例如返回的 IconButton */
  leading?: ReactNode;
  /** 页面的一级标题。和 TitleInBar 里的一样时只留给读屏 */
  title: string;
  /** 标题后面，例如状态标签、“14:32 已自动保存” */
  badge?: ReactNode;
  /** 右边的操作：主要按钮最多一个，放最右；次要的超过两个时收进“更多” */
  actions?: ReactNode;
  className?: string;
  classNames?: { title?: string; description?: string; actions?: string };
} & (
  | {
      /** 放在留白的页面里，没有底色和线 */
      variant?: "plain";
      /** 标题下面的一行，例如这个页面能做什么、编号和创建信息 */
      description?: ReactNode;
      children?: undefined;
    }
  | {
      /** 列表这类内容通到边的页面：高 48 的通栏，下面一条线 */
      variant: "bar";
      description?: undefined;
      /** 接在标题后面，占满剩下的宽度，例如保存的视图 */
      children?: ReactNode;
    }
);

/**
 * 手机上标题写在顶部栏里，由外框把那句话传进来。页头里同样的标题不再写一遍，只留给读屏，
 * leading 也让给顶部栏的
 */
export const TitleInBar = createContext<string | undefined>(undefined);

/** 页头 PageHeader：页面标题和页面级的操作 */
export function PageHeader({
  variant = "plain",
  leading,
  title,
  badge,
  description,
  actions,
  className,
  classNames,
  children,
}: PageHeaderProps) {
  const inBar = use(TitleInBar) === title;
  if (inBar && !badge && !description && !children && !actions)
    return <h1 className="sr-only">{title}</h1>;

  const bar = variant === "bar";
  // 旁边有返回按钮、标签时，标题的行高跟按钮一样是 32，几样的上边对齐
  const beside = !!leading || !!badge;
  const heading = (
    <h1
      className={
        inBar
          ? "sr-only"
          : mergeClasses(
              "font-ui-semibold text-ui-text-primary",
              bar ? "truncate text-ui-2xl" : beside ? "text-ui-3xl/8" : "text-ui-3xl",
              classNames?.title,
            )
      }
    >
      {title}
    </h1>
  );
  const name = badge ? (
    <div className="flex min-w-0 gap-3 max-md:gap-2">
      {heading}
      {/* 和标题的一行一样高：标题换成几行时，还在第一行旁边 */}
      <div className="flex">
        <div className="flex min-h-[min(100%,--spacing(8))] items-center self-start">{badge}</div>
      </div>
    </div>
  ) : (
    heading
  );
  return (
    <div
      className={mergeClasses(
        bar
          ? "flex h-ui-bar shrink-0 items-center gap-4 border-b border-ui-border-default px-6 max-md:h-auto max-md:min-h-ui-bar max-md:flex-wrap max-md:px-4 max-md:py-2"
          : // 窄屏上放不下时，操作换到下一行
            cx("flex max-xl:flex-wrap", beside ? "items-start gap-3" : "items-center gap-4"),
        className,
      )}
    >
      {bar ? (
        <>
          {leading && !inBar ? (
            // 一起换行，返回按钮不会单独占一行
            <div className="flex max-w-full min-w-0 items-center gap-4">
              {leading}
              {name}
            </div>
          ) : (
            name
          )}
          {/* 手机上剩下的地方太窄时，换到下一行 */}
          <div className={cx("flex min-w-0 flex-1 items-center", !!children && "max-md:min-w-40")}>
            {children}
          </div>
        </>
      ) : (
        <>
          {!inBar && leading}
          <div
            className={cx(
              "flex min-w-0 flex-1 flex-col max-xl:basis-40",
              beside ? "gap-1" : "gap-0.5",
            )}
          >
            {name}
            {description && (
              <div
                className={mergeClasses(
                  "text-ui-sm text-ui-text-secondary",
                  classNames?.description,
                )}
              >
                {description}
              </div>
            )}
          </div>
        </>
      )}
      {actions && (
        <div
          className={mergeClasses(
            "flex shrink-0 items-center gap-2 max-md:shrink max-md:flex-wrap",
            classNames?.actions,
          )}
        >
          {actions}
        </div>
      )}
    </div>
  );
}
