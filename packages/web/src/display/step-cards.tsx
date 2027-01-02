import type { ReactNode } from "react";
import { mergeClasses } from "../common/lib.ts";

export type StepCardsProps = {
  /** 三到四个 StepCard，按先后排 */
  children: ReactNode;
  /** 例如 ui-tablet:gap-4 */
  className?: string;
};

/** 步骤卡片 StepCards：没有底，整组放进一张白色面板。手机上竖着排，编号之间连一条线 */
export const StepCards = ({ children, className }: StepCardsProps) => (
  <ol
    className={mergeClasses(
      "flex flex-col [counter-reset:ui-step] ui-tablet:flex-row ui-tablet:gap-6 ui-desktop:gap-8",
      className,
    )}
  >
    {children}
  </ol>
);

export type StepCardProps = {
  /** 代替圆圈里的编号，例如一个 20 的图标。不写时从 1 开始自动编 */
  leading?: ReactNode;
  /** 这一步做什么，从上往下排。文字用说明的字样，标题自己写，写动作，例如“邀请成员” */
  children: ReactNode;
  className?: string;
  classNames?: {
    /** 放编号的圆圈：大小、颜色 */
    leading?: string;
    /** 放内容的那一块：间隔、字号 */
    content?: string;
  };
};

/** 一步 StepCard：放进 StepCards */
export const StepCard = ({ leading, children, className, classNames }: StepCardProps) => (
  <li
    className={mergeClasses(
      "group/step flex min-w-0 flex-1 gap-4 border-ui-border-subtle [counter-increment:ui-step] ui-tablet:flex-col ui-tablet:gap-5 ui-tablet:not-first:border-l ui-tablet:not-first:pl-6 ui-desktop:not-first:pl-8",
      className,
    )}
  >
    <span aria-hidden className="flex shrink-0 flex-col items-center gap-2 ui-tablet:items-start">
      <span
        className={mergeClasses(
          "flex size-10 items-center justify-center rounded-ui-full bg-ui-brand-muted font-ui-number text-ui-xl font-ui-bold text-ui-brand-text ui-tablet:size-12 ui-tablet:text-ui-2xl forced-colors:border",
          leading === undefined && "before:content-[counter(ui-step)]",
          classNames?.leading,
        )}
      >
        {leading}
      </span>
      <span className="w-0.5 flex-1 bg-ui-border-default group-last/step:hidden ui-tablet:hidden forced-colors:bg-[CanvasText]" />
    </span>
    <div
      className={mergeClasses(
        "flex min-w-0 flex-col gap-1 pt-2 pb-8 text-ui-lg leading-ui-relaxed text-ui-text-secondary ui-tablet:gap-2 ui-tablet:p-0",
        classNames?.content,
      )}
    >
      {children}
    </div>
  </li>
);
