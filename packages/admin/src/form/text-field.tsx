"use client";

import { Input } from "@base-ui/react/input";
import { type ComponentProps, type ReactNode, useRef } from "react";
import { ClearButton } from "../parts/clear-button.tsx";
import { fieldAside, fieldBox, fieldInput, type FieldSize } from "../parts/field-box.ts";
import { Disabled, useDisabled } from "../parts/disabled.ts";
import { useFieldError } from "../parts/field-context.ts";
import { type IconComponent, mergeClasses } from "../common/lib.ts";

export type TextFieldProps = Omit<
  ComponentProps<typeof Input>,
  "size" | "className" | "style" | "render"
> & {
  size?: FieldSize;
  /** 前面的图标，leading 的简写 */
  icon?: IconComponent;
  /** 输入框前面、后面的内容，例如“¥”“元”、一个小按钮。点到上面的文字也算点输入框，禁用时按钮跟着禁用 */
  leading?: ReactNode;
  trailing?: ReactNode;
  /** 放在表单项里不用传，跟着表单项的错误走 */
  error?: boolean;
  /** 传了就能清除：有内容时，悬停或正在输入会出现清除图标 */
  onClear?: () => void;
  /** 改外框，例如 w-60 */
  className?: string;
  classNames?: { input?: string };
};

/** 文本框 TextField：默认高 32，表格行内用 sm，登录页用 lg */
export function TextField({
  size = "md",
  icon: Icon,
  leading,
  trailing,
  error,
  onClear,
  disabled: own,
  readOnly,
  className,
  classNames,
  ref,
  ...rest
}: TextFieldProps) {
  const box = useRef<HTMLDivElement>(null);
  const disabled = useDisabled(own);
  const invalid = useFieldError(error);
  const clearable = onClear && !disabled && !readOnly && Boolean(rest.value);
  const focusInput = () => box.current?.querySelector("input")?.focus();
  return (
    <div
      ref={box}
      // 点到图标、前后缀和留白，也算点输入框
      onMouseDown={(event) => {
        if ((event.target as Element).closest("input, button")) return;
        event.preventDefault();
        focusInput();
      }}
      className={mergeClasses(
        "group/field cursor-text",
        fieldBox({ size, error: invalid, disabled, readOnly }),
        className,
      )}
    >
      {Icon && <Icon size={16} className={fieldAside(disabled)} />}
      {leading && (
        <Disabled value={disabled}>
          <span className={fieldAside(disabled)}>{leading}</span>
        </Disabled>
      )}
      <Input
        {...rest}
        ref={ref}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={invalid || undefined}
        className={mergeClasses(fieldInput, classNames?.input)}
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
      {trailing && (
        <Disabled value={disabled}>
          <span className={fieldAside(disabled)}>{trailing}</span>
        </Disabled>
      )}
    </div>
  );
}
