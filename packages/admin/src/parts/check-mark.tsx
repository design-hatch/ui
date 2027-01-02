import { Check, Minus } from "lucide-react";
import { cx } from "../common/lib.ts";

/** 勾选的方框。on 是已选或部分选中 */
export const checkBox = (on: boolean, disabled: boolean, invalid = false) =>
  cx(
    "inline-flex size-4 shrink-0 items-center justify-center rounded-ui-sm text-ui-brand-on-solid transition-[background-color,box-shadow] duration-ui-fast forced-colors:border",
    disabled && "forced-colors:border-[GrayText] forced-colors:text-[GrayText]",
    on
      ? disabled
        ? "bg-ui-control-off"
        : "bg-ui-brand-solid"
      : cx(
          "inset-ring",
          disabled
            ? "bg-ui-bg-disabled inset-ring-ui-border-default"
            : cx(
                "bg-ui-bg-surface",
                invalid ? "inset-ring-ui-error-solid" : "inset-ring-ui-border-strong",
              ),
        ),
  );

/** 方框里的勾，部分选中是横线 */
export const checkIcon = (indeterminate: boolean) => (indeterminate ? Minus : Check);

export type CheckMarkProps = {
  checked: boolean;
  /** 只选了一部分 */
  indeterminate?: boolean;
  disabled?: boolean;
};

/**
 * 只画出来的勾选记号，和 Checkbox 一个样子，自己不能操作。
 * 用在整行都能点的地方：多选的选项、树、穿梭框，选没选由那一行告诉读屏
 */
export function CheckMark({ checked, indeterminate = false, disabled = false }: CheckMarkProps) {
  const on = checked || indeterminate;
  const Mark = checkIcon(indeterminate);
  return (
    <span aria-hidden className={checkBox(on, disabled)}>
      {on && <Mark size={12} strokeWidth={2.5} className="block" />}
    </span>
  );
}
