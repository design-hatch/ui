"use client";

import { Radio as BaseRadio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { createContext, type ReactNode, useContext, useId } from "react";
import { ChoiceItem } from "../parts/choice-item.tsx";
import { FormItemError, useFieldDisabled, useFieldError } from "../parts/form-item-context.ts";
import { cx, focusOuter, mergeClasses } from "../common/lib.ts";

const RadioGroupState = createContext<{ value: string | null; disabled: boolean }>({
  value: null,
  disabled: false,
});

export type RadioGroupProps<Value extends string> = {
  /** 还没选时是 null */
  value: Value | null;
  onValueChange: (value: Value) => void;
  /** 选项竖着排还是横着排 */
  layout?: "vertical" | "horizontal";
  /** 整组都不能选 */
  disabled?: boolean;
  /** 放在表单项里不用传，跟着表单项的错误走 */
  error?: boolean;
  /** 没有放在表单项里时要写，说明这一组选的是什么 */
  "aria-label"?: string;
  name?: string;
  /** Radio 或 OptionCard。卡片要排成几列时，外面自己套一层 grid */
  children: ReactNode;
  /** 只用来排布 */
  className?: string;
};

/** 单选的一组 RadioGroup：整组只停一次 Tab，用方向键换，换到哪个就选中哪个 */
export function RadioGroup<Value extends string>({
  value,
  onValueChange,
  layout = "vertical",
  disabled: own,
  error,
  children,
  className,
  ...rest
}: RadioGroupProps<Value>) {
  const disabled = useFieldDisabled(own);
  const invalid = useFieldError(error);
  return (
    <RadioGroupState.Provider value={{ value, disabled }}>
      <FormItemError.Provider value={invalid}>
        <BaseRadioGroup
          {...rest}
          value={value}
          onValueChange={(next) => onValueChange(next as Value)}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          className={mergeClasses(
            "flex",
            layout === "vertical" ? "flex-col gap-2" : "flex-wrap gap-x-6 gap-y-2",
            className,
          )}
        >
          {children}
        </BaseRadioGroup>
      </FormItemError.Provider>
    </RadioGroupState.Provider>
  );
}

/** 这一项有没有选中、能不能选，要看它所在的一组 */
export function useRadioState(value: string, disabled = false) {
  const group = useContext(RadioGroupState);
  return { checked: group.value === value, disabled: disabled || group.disabled };
}

export type RadioMarkProps = {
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
    <BaseRadio.Root
      value={value}
      disabled={disabled}
      aria-labelledby={labelId}
      aria-describedby={descriptionId}
      className={cx(
        // 记号只有 16，点按的范围往外扩 8
        "relative inline-flex size-4 shrink-0 items-center justify-center rounded-ui-full transition-[background-color,box-shadow] duration-ui-fast after:absolute after:-inset-2 forced-colors:border",
        focusOuter,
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
      <BaseRadio.Indicator className="size-1.5 rounded-ui-full bg-ui-brand-on-solid forced-colors:bg-[CanvasText]" />
    </BaseRadio.Root>
  );
}

export type RadioProps = {
  value: string;
  disabled?: boolean;
  /** 选项文字 */
  children: ReactNode;
  description?: ReactNode;
  className?: string;
};

/** 单选 Radio：放在 RadioGroup 里。选项不超过 5 个、要直接看到全部时用，更多时改用下拉选择 */
export function Radio({ value, disabled: own, children, description, className }: RadioProps) {
  const id = useId();
  const { disabled } = useRadioState(value, own);
  const descriptionId = description ? `${id}-description` : undefined;
  return (
    <ChoiceItem
      render={<label className={mergeClasses("group/check inline-flex w-fit gap-2", className)} />}
    >
      <span className="flex h-[21px] items-center">
        <RadioMark
          value={value}
          disabled={disabled}
          labelId={`${id}-label`}
          descriptionId={descriptionId}
        />
      </span>
      <span className="flex min-w-0 flex-col">
        <span
          id={`${id}-label`}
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
