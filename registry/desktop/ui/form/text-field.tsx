"use client";

import { Input } from "@base-ui/react/input";
import type { ComponentProps } from "react";
import { cx, type IconComponent } from "@/components/ui/lib";
import { ClearButton } from "@/components/ui/parts/clear-button";
import { Field, type FieldTexts } from "@/components/ui/parts/field";
import {
  fieldIcon,
  fieldBox,
  fieldInput,
  type FieldSize,
  focusFieldInput,
} from "@/components/ui/parts/field-box";

export type TextFieldProps = Omit<
  ComponentProps<typeof Input>,
  keyof FieldTexts | "size" | "style" | "render"
> &
  FieldTexts & {
    /** md 高 32；lg 高 40，单独放一行、要显眼时用，例如“添加一件事” */
    size?: FieldSize;
    icon?: IconComponent;
    trailingIcon?: IconComponent;
    /** 正在输入、里面有字时，右边出现清除图标 */
    clearable?: boolean;
  };

/**
 * 文本框 TextField。name、type、maxLength、onBlur 这些照原生的 <input> 传，ref 也是那个 <input>。
 * 可以受控，也可以只写 name 放进 <form>。自己接回车、Esc 时，先用 isComposing() 让开拼音选字
 */
export function TextField({
  label,
  labelHidden,
  labelEnd,
  description,
  error,
  required,
  className,
  size = "md",
  on,
  icon: Icon,
  trailingIcon: TrailingIcon,
  clearable = true,
  disabled,
  readOnly,
  placeholder,
  // 不写 type 时，Chrome 在 Windows 高对比度下不会把禁用的字变灰
  type = "text",
  ...rest
}: TextFieldProps) {
  const clears = clearable && !disabled && !readOnly;
  return (
    <Field
      label={label}
      labelHidden={labelHidden}
      labelEnd={labelEnd}
      description={description}
      error={error}
      required={required}
      disabled={disabled}
      className={className}
    >
      <div
        onMouseDown={focusFieldInput}
        className={cx("gap-2", fieldBox({ size, on, error: Boolean(error), disabled, readOnly }))}
      >
        {Icon && <Icon size={16} className={fieldIcon(disabled)} />}
        <Input
          {...rest}
          type={type}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          // 清除图标靠占位文字在不在，判断里面有没有字，所以没有占位文字时也要留一个空格
          placeholder={placeholder || " "}
          className={cx("peer", fieldInput())}
        />
        {/* 图标比按钮小一圈，往外让 4，图标离边和文字才正好 */}
        {clears && (
          <ClearButton className="-mx-1 peer-placeholder-shown:hidden peer-not-focus:hidden" />
        )}
        {TrailingIcon && (
          <TrailingIcon
            size={16}
            className={cx(
              fieldIcon(disabled),
              clears && "peer-[:focus:not(:placeholder-shown)]:hidden",
            )}
          />
        )}
      </div>
    </Field>
  );
}
