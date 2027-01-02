"use client";

import { Input } from "@base-ui/react/input";
import type { ComponentProps, ReactNode } from "react";
import { ClearButton } from "../parts/clear-button.tsx";
import { FieldFrame, type FieldClassNames, type FieldTexts } from "../parts/field-frame.tsx";
import { fieldBox, fieldIcon, fieldInput } from "../parts/field-box.ts";
import { IconSlot } from "../parts/icon-slot.tsx";
import { cx, mergeClasses } from "../common/lib.ts";

export type TextFieldProps = Omit<
  ComponentProps<typeof Input>,
  keyof FieldTexts | "size" | "style" | "render"
> &
  FieldTexts & {
    /** 前面的图标，写好的，例如 <Mail /> */
    icon?: ReactNode;
    /** 框里最前面的内容，排在 icon 后面，例如 https://、+86。点它等于点输入框，按钮除外 */
    leading?: ReactNode;
    /** 框里最后面的内容，例如单位、一个按钮，离右边 16。按钮离右边要近一些，自己写 -mr-2 这样的间距 */
    trailing?: ReactNode;
    /** 正在输入、里面有字时，右边出现清除图标 */
    clearable?: boolean;
    /** 圆头的写 { box: "h-14 rounded-ui-full", input: "pl-5" } */
    classNames?: FieldClassNames;
  };

/**
 * 文本框 TextField。name、type、autoComplete、inputMode 这些照原生的 <input> 传，
 * 传对了手机才会弹出合适的键盘，浏览器才会自动填充。可以受控，也可以只写 name 放进 <form>。
 * disabled 时前后的按钮、链接一起禁用；不让改、但“复制”还要能点的，用 readOnly
 */
export function TextField({
  label,
  hideLabel,
  description,
  error,
  icon,
  leading,
  trailing,
  clearable = true,
  required,
  disabled,
  readOnly,
  placeholder,
  className,
  classNames,
  ...rest
}: TextFieldProps) {
  return (
    <FieldFrame
      label={label}
      hideLabel={hideLabel}
      description={description}
      error={error}
      required={required}
      disabled={disabled}
      className={className}
      classNames={classNames}
    >
      <div
        onMouseDown={(event) => {
          // 前后的字不抢焦点，点了停到输入框里
          if ((event.target as Element).closest("input, button, a, select")) return;
          event.preventDefault();
          event.currentTarget.querySelector("input")?.focus();
        }}
        className={mergeClasses(
          "flex h-ui-field items-center rounded-ui-xl",
          fieldBox({ error: Boolean(error), disabled, readOnly }),
          classNames?.box,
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
        {leading && (
          <fieldset
            role="presentation"
            disabled={disabled}
            className={cx(
              "flex shrink-0 items-center text-ui-lg",
              icon ? "pl-11" : "pl-4",
              fieldIcon(disabled),
            )}
          >
            {leading}
          </fieldset>
        )}
        <Input
          {...rest}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          // 清除图标靠占位文字在不在，判断里面有没有字，所以没有占位文字时也要留一个空格
          placeholder={placeholder ?? " "}
          className={mergeClasses(
            "peer h-full rounded-[inherit] pr-4",
            leading ? "pl-2" : icon ? "pl-11" : "pl-4",
            fieldInput,
            classNames?.input,
          )}
        />
        {clearable && !disabled && !readOnly && (
          <ClearButton className="mr-4 -ml-2 hidden peer-[:focus:not(:placeholder-shown)]:block" />
        )}
        {trailing && (
          <fieldset
            role="presentation"
            disabled={disabled}
            className={cx("mr-4 -ml-2 flex shrink-0 items-center text-ui-lg", fieldIcon(disabled))}
          >
            {trailing}
          </fieldset>
        )}
      </div>
    </FieldFrame>
  );
}
