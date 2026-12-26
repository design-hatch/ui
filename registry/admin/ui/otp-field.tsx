"use client";

import { OTPField } from "@base-ui/react/otp-field";
import { useContext, useId } from "react";
import { fieldBox } from "@/components/ui/field-box";
import { InFormItem, useFieldError } from "@/components/ui/form-item-context";
import { cx } from "@/components/ui/lib";

export type OtpFieldProps = {
  /** 只含数字 */
  value: string;
  onValueChange: (value: string) => void;
  /** 填满时触发，用来自动提交；粘贴同一串也会再触发一次。出错时保留已填的内容 */
  onComplete?: (value: string) => void;
  /** 几位 */
  length?: number;
  /** 放在表单项里不用传，跟着表单项的错误走 */
  error?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  /** 没有放在表单项里时，读屏念它 */
  "aria-label"?: string;
  name?: string;
  /** 只用来排布，例如 mx-auto */
  className?: string;
};

/** 验证码 OtpField：登录的二次验证用。可以粘贴整串，手机上能自动填短信里的验证码 */
export function OtpField({
  value,
  onValueChange,
  onComplete,
  length = 6,
  error,
  disabled = false,
  autoFocus = false,
  "aria-label": label = "验证码",
  name,
  className,
}: OtpFieldProps) {
  const id = useId();
  const labelled = useContext(InFormItem);
  const invalid = useFieldError(error);
  return (
    <OTPField.Root
      id={labelled ? undefined : id}
      value={value}
      onValueChange={(next) => onValueChange(next)}
      onValueComplete={onComplete && ((next) => onComplete(next))}
      length={length}
      disabled={disabled}
      name={name}
      className={cx("flex w-fit gap-2", className)}
    >
      {!labelled && (
        <label htmlFor={id} className="sr-only">
          {label}
        </label>
      )}
      {Array.from({ length }, (_, index) => (
        <OTPField.Input
          key={index}
          autoFocus={autoFocus && index === 0}
          aria-label={index === 0 ? undefined : `第 ${index + 1} 位，共 ${length} 位`}
          aria-invalid={invalid || undefined}
          className={cx(
            "h-12 w-10 min-w-0 text-center font-ui-number text-ui-2xl font-semibold outline-none",
            fieldBox({ error: invalid, disabled }),
          )}
        />
      ))}
    </OTPField.Root>
  );
}
