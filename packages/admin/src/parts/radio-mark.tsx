"use client";

import { Radio } from "@base-ui/react/radio";
import { createContext, useContext } from "react";
import { useFieldError } from "./field-context.ts";
import { cx, focusOuter } from "../common/lib.ts";

/** RadioGroup 告诉里面的 Radio、OptionCard 选中的是哪个 */
export const RadioGroupState = createContext<{ value: string | null; disabled: boolean }>({
  value: null,
  disabled: false,
});

/** 这一项有没有选中、能不能选，要看它所在的一组 */
export function useRadioState(value: string, disabled = false) {
  const group = useContext(RadioGroupState);
  return { checked: group.value === value, disabled: disabled || group.disabled };
}

type RadioMarkProps = {
  value: string;
  disabled?: boolean;
  labelId: string;
  descriptionId?: string;
};

/** 单选的记号。外面的 <label> 要写 group/check，悬停在文字上时记号也会变 */
export function RadioMark({ value, disabled: own, labelId, descriptionId }: RadioMarkProps) {
  const { checked, disabled } = useRadioState(value, own);
  const invalid = useFieldError();
  return (
    <Radio.Root
      value={value}
      disabled={disabled}
      aria-labelledby={labelId}
      aria-describedby={descriptionId}
      className={cx(
        // 记号只有 16，点按的范围往外扩 8
        "relative inline-flex size-4 shrink-0 items-center justify-center rounded-ui-full transition-[background-color,box-shadow] duration-ui-fast after:absolute after:-inset-2 forced-colors:border",
        focusOuter,
        disabled && "forced-colors:border-[GrayText]",
        checked
          ? disabled
            ? "bg-ui-control-off"
            : "bg-ui-brand-solid group-hover/check:bg-ui-brand-solid-hover"
          : cx(
              "inset-ring",
              disabled
                ? "bg-ui-bg-disabled inset-ring-ui-border-default"
                : cx(
                    "bg-ui-bg-surface",
                    invalid
                      ? "inset-ring-ui-error-solid"
                      : "inset-ring-ui-border-strong group-hover/check:inset-ring-ui-border-selected",
                  ),
            ),
      )}
    >
      <Radio.Indicator
        className={cx(
          "size-1.5 rounded-ui-full bg-ui-brand-on-solid",
          disabled ? "forced-colors:bg-[GrayText]" : "forced-colors:bg-[CanvasText]",
        )}
      />
    </Radio.Root>
  );
}
