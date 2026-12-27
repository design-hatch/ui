"use client";

import { Input } from "@base-ui/react/input";
import type { ComponentProps, ReactNode } from "react";
import { ClearButton } from "@/components/ui/parts/clear-button";
import { Field, type FieldTexts } from "@/components/ui/parts/field";
import { fieldBox, fieldIcon, fieldInput } from "@/components/ui/field-box";
import { IconSlot } from "@/components/ui/parts/icon-slot";
import { cx } from "@/components/ui/lib";

export type TextFieldProps = Omit<
  ComponentProps<typeof Input>,
  keyof FieldTexts | "size" | "style" | "render"
> &
  FieldTexts & {
    /** 前面的图标，写好的，例如 <Mail /> */
    icon?: ReactNode;
    /** 正在输入、里面有字时，右边出现清除图标 */
    clearable?: boolean;
  };

/**
 * 文本框 TextField。name、type、autoComplete、inputMode 这些照原生的 <input> 传，
 * 传对了手机才会弹出合适的键盘，浏览器才会自动填充。可以受控，也可以只写 name 放进 <form>
 */
export function TextField({
  label,
  description,
  error,
  on = "page",
  icon,
  clearable = true,
  required,
  disabled,
  readOnly,
  placeholder,
  className,
  ...rest
}: TextFieldProps) {
  return (
    <Field
      label={label}
      description={description}
      error={error}
      required={required}
      disabled={disabled}
      className={className}
    >
      <div
        className={cx(
          "flex h-12 items-center rounded-ui-xl",
          fieldBox({ on, error: Boolean(error), disabled, readOnly }),
        )}
      >
        {icon && (
          <IconSlot
            size={20}
            className={cx("pointer-events-none absolute left-4", fieldIcon(disabled))}
          >
            {icon}
          </IconSlot>
        )}
        <Input
          {...rest}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          // 清除图标靠占位文字在不在，判断里面有没有字，所以没有占位文字时也要留一个空格
          placeholder={placeholder ?? " "}
          className={cx(
            "peer h-full rounded-[inherit] pr-4",
            icon ? "pl-11" : "pl-4",
            fieldInput(on),
          )}
        />
        {clearable && !disabled && !readOnly && (
          <ClearButton className="mr-4 -ml-2 hidden peer-[:focus:not(:placeholder-shown)]:block" />
        )}
      </div>
    </Field>
  );
}
