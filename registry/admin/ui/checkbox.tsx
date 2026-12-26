"use client";

import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { Check, Minus } from "lucide-react";
import { type ReactNode, useId } from "react";
import { ChoiceItem } from "@/components/ui/choice-item";
import { useFieldDisabled, useFieldError } from "@/components/ui/form-item-context";
import { cx, focusOuter } from "@/components/ui/lib";

export type CheckboxProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** 只选了一部分，用在表格的表头 */
  indeterminate?: boolean;
  disabled?: boolean;
  error?: boolean;
  /** 选项文字。只要记号时不写，另外传 aria-label */
  children?: ReactNode;
  description?: ReactNode;
  "aria-label"?: string;
  /** 文字写在别处时，传它们的 id，例如选项卡片 */
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  name?: string;
  value?: string;
  className?: string;
};

/**
 * 复选 Checkbox：可以多选，或单独表示“同意”。改了马上生效的用开关。
 * 几个放进一个表单项时，外面套一层 role="group" 并写 aria-label，读屏才知道它们是一组
 */
export function Checkbox({
  checked,
  onCheckedChange,
  indeterminate = false,
  disabled: own,
  error,
  children,
  description,
  className,
  ...rest
}: CheckboxProps) {
  const id = useId();
  const labelId = children ? `${id}-label` : undefined;
  const descriptionId = children && description ? `${id}-description` : undefined;
  const disabled = useFieldDisabled(own);
  const invalid = useFieldError(error);
  const on = checked || indeterminate;
  const Mark = indeterminate ? Minus : Check;
  const box = (
    <BaseCheckbox.Root
      aria-labelledby={labelId}
      aria-describedby={descriptionId}
      {...rest}
      checked={checked}
      indeterminate={indeterminate}
      disabled={disabled}
      onCheckedChange={onCheckedChange}
      className={cx(
        // 记号只有 16，点按的范围往外扩 8
        "relative inline-flex size-4 shrink-0 items-center justify-center rounded-ui-sm text-ui-brand-on-solid transition-[background-color,box-shadow] duration-ui-fast after:absolute after:-inset-2",
        focusOuter,
        on
          ? disabled
            ? "bg-ui-control-off"
            : "bg-ui-brand-solid hover:bg-ui-brand-solid-hover"
          : cx(
              "inset-ring",
              disabled
                ? "bg-ui-bg-disabled inset-ring-ui-border-default"
                : cx(
                    "bg-ui-bg-surface",
                    invalid
                      ? "inset-ring-ui-error-solid"
                      : "inset-ring-ui-border-strong group-hover/check:inset-ring-ui-border-selected hover:inset-ring-ui-border-selected",
                  ),
            ),
      )}
    >
      <BaseCheckbox.Indicator>
        <Mark size={12} strokeWidth={2.5} className="block" />
      </BaseCheckbox.Indicator>
    </BaseCheckbox.Root>
  );
  if (!children) return <span className={cx("flex w-fit", className)}>{box}</span>;
  return (
    <ChoiceItem render={<label className={cx("group/check inline-flex gap-2", className)} />}>
      <span className="flex h-[21px] items-center">{box}</span>
      <span className="flex min-w-0 flex-col">
        <span
          id={labelId}
          className={cx("text-ui-md", disabled ? "text-ui-text-disabled" : "text-ui-text-primary")}
        >
          {children}
        </span>
        {description && (
          <span id={descriptionId} className="text-ui-xs text-ui-text-secondary">
            {description}
          </span>
        )}
      </span>
    </ChoiceItem>
  );
}
