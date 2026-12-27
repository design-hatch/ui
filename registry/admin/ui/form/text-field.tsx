"use client";

import { Input } from "@base-ui/react/input";
import { type ComponentProps, type ReactNode, useRef } from "react";
import { ClearButton } from "@/components/ui/parts/clear-button";
import { fieldAside, fieldBox, fieldInput, type FieldSize } from "@/components/ui/parts/field-box";
import { useFieldDisabled, useFieldError } from "@/components/ui/parts/form-item-context";
import { cx, type IconComponent } from "@/components/ui/lib";

export type TextFieldProps = Omit<
  ComponentProps<typeof Input>,
  "size" | "prefix" | "className" | "style" | "render"
> & {
  size?: FieldSize;
  /** 前面的图标 */
  icon?: IconComponent;
  /** 前后的文字，例如“¥”“元” */
  prefix?: ReactNode;
  suffix?: ReactNode;
  /** 放在表单项里不用传，跟着表单项的错误走 */
  error?: boolean;
  /** 传了就能清除：有内容时，悬停或正在输入会出现清除图标 */
  onClear?: () => void;
  /** 只用来排布，例如 w-60 */
  className?: string;
};

/** 文本框 TextField：默认高 32，表格行内用 sm，登录页用 lg */
export function TextField({
  size = "md",
  icon: Icon,
  prefix,
  suffix,
  error,
  onClear,
  disabled: own,
  readOnly,
  className,
  ref,
  ...rest
}: TextFieldProps) {
  const box = useRef<HTMLDivElement>(null);
  const disabled = useFieldDisabled(own);
  const invalid = useFieldError(error);
  const clearable = onClear && !disabled && !readOnly && Boolean(rest.value);
  const focusInput = () => box.current?.querySelector("input")?.focus();
  return (
    <div
      ref={box}
      // 点到图标、前后缀和留白，也算点输入框
      onMouseDown={(event) => {
        if (event.target instanceof HTMLInputElement) return;
        event.preventDefault();
        focusInput();
      }}
      className={cx(
        "group/field cursor-text",
        fieldBox({ size, error: invalid, disabled, readOnly }),
        className,
      )}
    >
      {Icon && <Icon size={16} className={fieldAside(disabled)} />}
      {prefix && <span className={fieldAside(disabled)}>{prefix}</span>}
      <Input
        {...rest}
        ref={ref}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={invalid || undefined}
        className={fieldInput}
      />
      {clearable && (
        <ClearButton
          onClear={() => {
            onClear();
            focusInput();
          }}
          className="not-group-hover/field:not-group-focus-within/field:invisible"
        />
      )}
      {suffix && <span className={fieldAside(disabled)}>{suffix}</span>}
    </div>
  );
}
