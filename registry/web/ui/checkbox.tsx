"use client";

import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { Check, Minus } from "lucide-react";
import { type ComponentProps, type ReactNode, useId } from "react";
import { cx } from "@/components/ui/lib";

export type CheckboxProps = Omit<
  ComponentProps<typeof BaseCheckbox.Root>,
  "className" | "style" | "render" | "children" | "parent"
> & {
  error?: boolean;
  /** 选项文字，可以带链接，例如“我已阅读并同意《服务条款》”。只要方框时不写，另外传 aria-label */
  children?: ReactNode;
  /** 只用来排布，例如 mt-2 */
  className?: string;
};

/** 复选 Checkbox：可以多选，或单独表示“同意”。不预先勾选同意条款 */
export function Checkbox({ error = false, disabled, children, className, ...rest }: CheckboxProps) {
  const labelId = useId();
  const box = (
    <BaseCheckbox.Root
      aria-labelledby={children ? labelId : undefined}
      aria-invalid={error || undefined}
      {...rest}
      disabled={disabled}
      className={cx(
        "relative inline-flex size-6 shrink-0 items-center justify-center rounded-ui-md transition-[background-color,box-shadow] duration-ui-fast",
        // 点按的范围往外扩到 44；焦点描边离方框 2，圆角跟着放大
        "before:absolute before:-inset-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ui-border-focus",
        "data-unchecked:not-data-indeterminate:inset-ring-2",
        disabled
          ? "text-ui-bg-surface data-checked:bg-ui-text-disabled data-indeterminate:bg-ui-text-disabled data-unchecked:not-data-indeterminate:bg-ui-bg-disabled data-unchecked:not-data-indeterminate:inset-ring-ui-border-default"
          : cx(
              "text-ui-brand-on-solid data-checked:bg-ui-brand-solid data-indeterminate:bg-ui-brand-solid",
              "group-hover/check:data-checked:bg-ui-brand-solid-hover",
              error
                ? "data-unchecked:not-data-indeterminate:inset-ring-ui-error-text"
                : "data-unchecked:not-data-indeterminate:inset-ring-ui-border-strong group-hover/check:data-unchecked:not-data-indeterminate:inset-ring-ui-border-selected",
            ),
      )}
    >
      <BaseCheckbox.Indicator className="group/mark flex">
        <Check size={16} strokeWidth={2.5} className="group-data-indeterminate/mark:hidden" />
        <Minus size={16} strokeWidth={2.5} className="hidden group-data-indeterminate/mark:block" />
      </BaseCheckbox.Indicator>
    </BaseCheckbox.Root>
  );
  if (!children) return <span className={cx("group/check flex w-fit", className)}>{box}</span>;
  return (
    <label className={cx("group/check flex w-fit items-start gap-3 py-1.5", className)}>
      {box}
      <span
        id={labelId}
        className={cx("text-ui-lg", disabled ? "text-ui-text-disabled" : "text-ui-text-primary")}
      >
        {children}
      </span>
    </label>
  );
}
