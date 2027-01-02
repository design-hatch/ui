"use client";

import { OTPField } from "@base-ui/react/otp-field";
import { useContext, useId } from "react";
import { fieldBox } from "../parts/field-box.ts";
import { useDisabled } from "../parts/disabled.ts";
import { InField, useFieldError } from "../parts/field-context.ts";
import { cx, mergeClasses } from "../common/lib.ts";

export type OtpFieldProps = {
  /** 只含数字 */
  value: string;
  onValueChange: (value: string) => void;
  /**
   * 填满时触发，用来自动提交；粘贴、自动填入新的一串也会触发。出错时保留已填的内容，
   * 填满以后只改一位不触发，所以页面上还要有提交按钮
   */
  onComplete?: (value: string) => void;
  /** 几位 */
  length?: number;
  /** 放在表单项里不用传，跟着表单项的错误走 */
  error?: boolean;
  disabled?: boolean;
  /** 正在校验时先不让改，样子不变，焦点也还在 */
  readOnly?: boolean;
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
  disabled: own,
  readOnly,
  autoFocus = false,
  "aria-label": label = "验证码",
  name,
  className,
}: OtpFieldProps) {
  const id = useId();
  const labelled = useContext(InField);
  const disabled = useDisabled(own);
  const invalid = useFieldError(error);
  return (
    <OTPField.Root
      id={labelled ? undefined : id}
      value={value}
      onValueChange={(next, { reason }) => {
        onValueChange(next);
        // 已经填满时，手机再自动填入一串新的，组件自己不算填完
        const swapped = [...next].filter((digit, index) => digit !== value[index]).length > 1;
        if (
          value.length === length &&
          next.length === length &&
          swapped &&
          reason !== "input-paste"
        )
          onComplete?.(next);
      }}
      onValueComplete={onComplete && ((next) => onComplete(next))}
      length={length}
      disabled={disabled}
      readOnly={readOnly}
      name={name}
      className={mergeClasses("relative flex w-fit max-w-full gap-2", className)}
    >
      {!labelled && (
        <label htmlFor={id} className="sr-only">
          {label}
        </label>
      )}
      {Array.from({ length }, (_, index) => (
        <OTPField.Input
          key={index}
          // 已经填了几位的，接着往后填
          autoFocus={autoFocus && index === Math.min(value.length, length - 1)}
          aria-label={index === 0 ? undefined : `第 ${index + 1} 位，共 ${length} 位`}
          aria-invalid={invalid || undefined}
          className={cx(
            "h-12 w-10 min-w-0 text-center font-ui-number text-ui-2xl font-ui-semibold outline-none forced-colors:outline-solid",
            fieldBox({ error: invalid, disabled }),
          )}
        />
      ))}
    </OTPField.Root>
  );
}
