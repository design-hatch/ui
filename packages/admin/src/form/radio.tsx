"use client";

import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { type ReactNode, useId } from "react";
import { ChoiceItem } from "../parts/choice-item.tsx";
import { RadioGroupState, RadioMark, useRadioState } from "../parts/radio-mark.tsx";
import { useDisabled } from "../parts/disabled.ts";
import { FieldError, useFieldError } from "../parts/field-context.ts";
import { cx, mergeClasses } from "../common/lib.ts";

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
  const disabled = useDisabled(own);
  const invalid = useFieldError(error);
  return (
    <RadioGroupState.Provider value={{ value, disabled }}>
      <FieldError.Provider value={invalid}>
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
      </FieldError.Provider>
    </RadioGroupState.Provider>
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
