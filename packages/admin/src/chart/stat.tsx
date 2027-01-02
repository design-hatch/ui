"use client";

import { CircleQuestionMark } from "lucide-react";
import { type ReactNode, useId } from "react";
import { cx, focusOuter, mergeClasses } from "../common/lib.ts";
import { Tooltip } from "../feedback/tooltip.tsx";

export type StatProps = {
  /** 这是什么数，例如“本月访问量” */
  label: string;
  /** 排好格式的数值，例如“9,860” */
  value: ReactNode;
  unit?: ReactNode;
  /** 解释这个数怎么算的，悬停问号时出现 */
  help?: string;
  /** 靠右，和数值同一行，例如 Sparkline。位置不够时先让它变窄，数字要写全 */
  trailing?: ReactNode;
  /** 下面一行小字，例如比上月涨了多少，或者几点更新的 */
  footer?: ReactNode;
  className?: string;
  classNames?: { label?: string; value?: string; footer?: string };
};

/** 一个数 Stat：名称、数值，和说明它的一行。不带外框，要框时放进 Card */
export function Stat({
  label,
  value,
  unit,
  help,
  trailing,
  footer,
  className,
  classNames,
}: StatProps) {
  const id = useId();
  return (
    <div
      role="group"
      aria-labelledby={id}
      className={mergeClasses("flex min-w-0 flex-col gap-2", className)}
    >
      <div className="flex h-5 items-center gap-1">
        <p
          id={id}
          title={label}
          className={mergeClasses(
            "min-w-0 truncate text-ui-sm text-ui-text-secondary",
            classNames?.label,
          )}
        >
          {label}
        </p>
        {help && (
          <Tooltip label={help}>
            <button
              type="button"
              aria-label={`${label}的说明`}
              className={cx("shrink-0 rounded-ui-full text-ui-text-tertiary", focusOuter)}
            >
              <CircleQuestionMark size={14} />
            </button>
          </Tooltip>
        )}
      </div>
      <div className="flex min-h-8 items-center gap-3">
        <p className="flex shrink-0 items-center gap-1 whitespace-nowrap">
          <span
            className={mergeClasses(
              "font-ui-number text-ui-3xl/8 font-ui-semibold text-ui-text-primary",
              classNames?.value,
            )}
          >
            {value}
          </span>
          {unit && <span className="text-ui-sm text-ui-text-secondary">{unit}</span>}
        </p>
        {trailing && <div className="ml-auto flex min-w-0 items-center">{trailing}</div>}
      </div>
      {footer && (
        <div
          className={mergeClasses(
            "flex min-h-4.5 flex-wrap items-center gap-x-1 text-ui-xs text-ui-text-secondary",
            classNames?.footer,
          )}
        >
          {footer}
        </div>
      )}
    </div>
  );
}
