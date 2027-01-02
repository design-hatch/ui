import type { ReactNode } from "react";
import { mergeClasses } from "../common/lib.ts";
import { IconSlot } from "../parts/icon-slot.tsx";
import { StatusIcon } from "./status-icon.tsx";

/** 圆底和图标的颜色。还没有内容用 brand，没有权限、已经过期用 neutral */
export type PageStateTone = "brand" | "neutral" | "success" | "warning" | "error";

const TONES: Record<PageStateTone, string> = {
  brand: "bg-ui-brand-subtle text-ui-brand-text",
  neutral: "bg-(--ui-neutral-bg,var(--color-ui-bg-sunken)) text-ui-text-secondary",
  success: "bg-ui-success-subtle text-ui-success-text",
  warning: "bg-ui-warning-subtle text-ui-warning-text",
  error: "bg-ui-error-subtle text-ui-error-text",
};

export type PageStateClassNames = {
  /** 圆底，或者插画外面的框：大小 */
  icon?: string;
  title?: string;
  message?: string;
  /** 放按钮的那一行：间隔、方向 */
  actions?: string;
};

export type PageStateProps = {
  /** 圆底里的图标，例如 <Inbox />。不传时 success、warning、error 画状态图标，另外两种没有圆底 */
  icon?: ReactNode;
  /** 项目自己的插画，代替圆底和图标，例如 <img src="…" alt="" />。手机上占 160×160，平板和桌面占 200×200 */
  illustration?: ReactNode;
  tone?: PageStateTone;
  /** 说清楚是什么情况，不写“出错了”“糟糕”。错误编号不写在这里 */
  title: ReactNode;
  /** 写用户能做什么。有错误编号时另起一行，放在最后 */
  message?: ReactNode;
  /** 放 Button，最要紧的写在前面，第二个用 secondary。手机上从上往下排、铺满，平板起排成一行 */
  actions?: ReactNode;
  /** 第几级标题。整页只有它时是 1，页面上另有标题时按层级传，样子不变 */
  level?: 1 | 2 | 3;
  className?: string;
  classNames?: PageStateClassNames;
};

/**
 * 整页状态 PageState：整页没有正常内容时用，放在导航和页脚中间，上下居中由页面排。
 * 提交后在原来的页面上换成它时，把焦点移到 <main> 上，读屏才会接着念
 */
export function PageState({
  icon,
  illustration,
  tone = "brand",
  title,
  message,
  actions,
  level = 1,
  className,
  classNames,
}: PageStateProps) {
  const Title = `h${level}` as const;
  const status = tone === "brand" || tone === "neutral" ? undefined : tone;
  return (
    <div
      className={mergeClasses(
        "mx-auto flex w-full max-w-120 flex-col items-center gap-6",
        className,
      )}
    >
      {illustration ? (
        <div
          className={mergeClasses(
            "relative size-40 shrink-0 *:size-full *:object-contain ui-tablet:size-50",
            classNames?.icon,
          )}
        >
          {illustration}
        </div>
      ) : (
        (icon || status) && (
          <div
            className={mergeClasses(
              "flex size-20 shrink-0 items-center justify-center rounded-ui-full ui-tablet:size-24",
              TONES[tone],
              classNames?.icon,
            )}
          >
            {icon ? (
              <IconSlot size={36} className="ui-tablet:*:size-11">
                {icon}
              </IconSlot>
            ) : (
              status && <StatusIcon tone={status} size={56} />
            )}
          </div>
        )
      )}
      <div className="flex w-full flex-col gap-2 text-center wrap-anywhere">
        <Title
          className={mergeClasses(
            "text-ui-3xl leading-ui-snug font-ui-bold text-balance text-ui-text-primary ui-tablet:text-ui-5xl ui-tablet:leading-ui-tight",
            classNames?.title,
          )}
        >
          {title}
        </Title>
        {message && (
          <div
            className={mergeClasses(
              "text-ui-lg leading-ui-relaxed text-pretty text-ui-text-secondary ui-tablet:text-ui-xl ui-tablet:leading-ui-relaxed",
              classNames?.message,
            )}
          >
            {message}
          </div>
        )}
      </div>
      {actions && (
        <div
          className={mergeClasses(
            "flex w-full flex-col gap-3 ui-tablet:flex-row ui-tablet:justify-center",
            classNames?.actions,
          )}
        >
          {actions}
        </div>
      )}
    </div>
  );
}
