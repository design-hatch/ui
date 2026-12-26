"use client";

import { OTPField } from "@base-ui/react/otp-field";
import { useRef } from "react";
import { Field, type FieldTexts } from "@/components/ui/field";
import { fieldBox } from "@/components/ui/field-box";
import { cx } from "@/components/ui/lib";
import { useFieldValue } from "@/components/ui/use-field-value";

export type OtpFieldProps = Omit<FieldTexts, "label"> & {
  /** 看不见，只给读屏念。上面的大标题已经写着要填什么 */
  label?: string;
  /** 只含数字 */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** 填满时触发，粘贴、自动填入新的一串也会触发。填满以后只改一位不触发，所以页面上还要有提交按钮 */
  onComplete?: (value: string) => void;
  /** 填满时提交所在的 <form>。表单里还有别的要填时关掉 */
  autoSubmit?: boolean;
  /** 几位 */
  length?: number;
  disabled?: boolean;
  /** 正在验证时先不让改，样子不变，焦点也还在 */
  readOnly?: boolean;
  required?: boolean;
  autoFocus?: boolean;
  name?: string;
};

/**
 * 验证码 OtpField：输完一格自动跳到下一格，可以粘贴整串，手机上能自动填短信里的验证码。
 * 多久能重新发送、正在验证，都写在 description 里
 */
export function OtpField({
  label = "验证码",
  description,
  error,
  on = "page",
  value,
  defaultValue = "",
  onValueChange,
  onComplete,
  autoSubmit = true,
  length = 6,
  disabled,
  readOnly,
  required,
  autoFocus = false,
  name,
  className,
}: OtpFieldProps) {
  const root = useRef<HTMLDivElement>(null);
  const [digits, setDigits] = useFieldValue(value, defaultValue, root);
  return (
    <Field
      label={label}
      labelHidden
      description={description}
      error={error}
      disabled={disabled}
      className={className}
    >
      <OTPField.Root
        ref={root}
        value={digits}
        onValueChange={(next, { reason }) => {
          setDigits(next);
          onValueChange?.(next);
          // 已经填满时，手机再自动填入一串新的，Base UI 不算填完
          const swapped = [...next].filter((digit, index) => digit !== digits[index]).length > 1;
          if (digits.length < length || next.length < length || !swapped) return;
          if (reason === "input-paste") return;
          onComplete?.(next);
          // 等新的数字写进表单再提交
          if (autoSubmit) setTimeout(() => root.current?.closest("form")?.requestSubmit());
        }}
        onValueComplete={(next) => onComplete?.(next)}
        autoSubmit={autoSubmit}
        length={length}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        name={name}
        className="relative flex gap-2"
      >
        {Array.from({ length }, (_, index) => (
          <OTPField.Input
            key={index}
            // 已经填了几位的，接着往后填
            autoFocus={autoFocus && index === Math.min(digits.length, length - 1)}
            aria-label={index === 0 ? undefined : `第 ${index + 1} 位，共 ${length} 位`}
            className={cx(
              "h-14 min-w-0 flex-1 rounded-ui-xl text-center font-ui-number text-ui-3xl leading-ui-tight font-semibold caret-ui-border-focus",
              fieldBox({ on, error: Boolean(error), disabled, focus: "self" }),
            )}
          />
        ))}
      </OTPField.Root>
    </Field>
  );
}
