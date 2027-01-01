import type { ReactNode } from "react";
import { mergeClasses } from "../common/lib.ts";

export type StatGroupProps = {
  /** 两到四个 Stat */
  children: ReactNode;
  /** 例如 mt-8。不要白底时写 rounded-none bg-transparent p-0 shadow-none */
  className?: string;
};

/** 统计组 StatGroup：几个 Stat 合成一张白色面板，平板起平分宽度，手机上两列 */
export const StatGroup = ({ children, className }: StatGroupProps) => (
  <dl
    className={mergeClasses(
      "grid grid-cols-2 gap-x-4 gap-y-6 rounded-ui-3xl ground-ui-surface bg-ui-bg-surface p-5 shadow-ui-sm ui-tablet:auto-cols-fr ui-tablet:grid-flow-col ui-tablet:grid-cols-none ui-tablet:gap-8 ui-tablet:p-10 forced-colors:border",
      className,
    )}
  >
    {children}
  </dl>
);

export type StatProps = {
  /** 已经排好格式的数，例如“98.6”。没有可靠来源的数字不要写 */
  value: ReactNode;
  /** 数后面的单位，字小一号，例如“%”“小时” */
  unit?: ReactNode;
  /** 这个数是什么，例如“按时完成的任务” */
  label: ReactNode;
  /** 名称下面再放一行，例如时间范围或来源 */
  footer?: ReactNode;
  className?: string;
  classNames?: {
    value?: string;
    label?: string;
    footer?: string;
  };
};

/** 统计数值 Stat：一个数和它的名称，直接显示，不滚动计数。放进 StatGroup，只有一个也放 */
export const Stat = ({ value, unit, label, footer, className, classNames }: StatProps) => (
  <div className={mergeClasses("flex min-w-0 flex-col gap-1", className)}>
    <dt
      className={mergeClasses(
        "order-2 text-ui-lg font-ui-medium text-ui-text-primary",
        classNames?.label,
      )}
    >
      {label}
    </dt>
    <dd className="order-1 flex items-end gap-1 whitespace-nowrap text-ui-text-primary">
      <span
        className={mergeClasses(
          "font-ui-number text-ui-5xl leading-ui-tight font-ui-bold ui-tablet:text-ui-6xl",
          classNames?.value,
        )}
      >
        {value}
      </span>
      {unit && (
        <span className="pb-1 text-ui-xl leading-ui-snug font-ui-semibold ui-tablet:text-ui-3xl">
          {unit}
        </span>
      )}
    </dd>
    {footer && (
      <dd className={mergeClasses("order-3 text-ui-sm text-ui-text-tertiary", classNames?.footer)}>
        {footer}
      </dd>
    )}
  </div>
);
