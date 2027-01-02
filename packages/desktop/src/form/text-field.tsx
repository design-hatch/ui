"use client";

import { Input } from "@base-ui/react/input";
import type { ComponentProps, ReactNode } from "react";
import { cx, type IconComponent, mergeClasses } from "../common/lib.ts";
import { ClearButton } from "../parts/clear-button.tsx";
import { type FieldBoxClassNames, FieldFrame, type FieldTexts } from "../parts/field-frame.tsx";
import {
  fieldBox,
  fieldIcon,
  fieldInput,
  fieldSlot,
  type FieldSize,
  focusFieldInput,
} from "../parts/field-box.ts";

export type TextFieldProps = Omit<
  ComponentProps<typeof Input>,
  keyof FieldTexts | "size" | "style" | "render"
> &
  FieldTexts & {
    /** md 高 32；lg 高 40，单独放一行、要显眼时用，例如“添加一件事” */
    size?: FieldSize;
    /** 框里最前面的图标 */
    icon?: IconComponent;
    /** 框里的前面，在图标后面，例如“https://”。框禁用时，里面的按钮跟着禁用，后面的也一样 */
    leading?: ReactNode;
    /** 框里的后面，例如单位、一个小图标。清除图标出来时让给它，要一直看得到就把 clearable 关掉 */
    trailing?: ReactNode;
    /** 正在输入、里面有字时，右边出现清除图标 */
    clearable?: boolean;
    classNames?: FieldBoxClassNames;
  };

/**
 * 文本框 TextField。name、type、maxLength、onBlur 这些照原生的 <input> 传，ref 也是那个 <input>。
 * 可以受控，也可以只写 name 放进 <form>。自己接回车、Esc 时，先用 isComposing() 让开拼音选字
 */
export function TextField({
  label,
  hideLabel,
  labelTrailing,
  description,
  error,
  required,
  className,
  classNames,
  size = "md",
  icon: Icon,
  leading,
  trailing,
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
    <FieldFrame
      label={label}
      hideLabel={hideLabel}
      labelTrailing={labelTrailing}
      description={description}
      error={error}
      required={required}
      disabled={disabled}
      className={className}
      classNames={classNames}
    >
      <div
        onMouseDown={focusFieldInput}
        className={mergeClasses(
          fieldBox({ size, error: Boolean(error), disabled, readOnly }),
          // 框太窄时，前后放不下的裁掉，不伸到外面
          "gap-2 overflow-clip",
          classNames?.box,
        )}
      >
        {Icon && <Icon size={16} className={fieldIcon(disabled)} />}
        {leading && (
          <fieldset role="presentation" disabled={disabled} className={fieldSlot(disabled)}>
            {leading}
          </fieldset>
        )}
        <Input
          {...rest}
          type={type}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          // 清除图标靠占位文字在不在，判断里面有没有字，所以没有占位文字时也要留一个空格
          placeholder={placeholder || " "}
          className={mergeClasses("peer", fieldInput, classNames?.input)}
        />
        {/* 图标比按钮小一圈，往外让 4，图标离边和文字才正好 */}
        {clears && (
          <ClearButton className="-mx-1 peer-placeholder-shown:hidden peer-not-focus:hidden" />
        )}
        {trailing && (
          <fieldset
            role="presentation"
            disabled={disabled}
            className={cx(
              fieldSlot(disabled),
              clears && "peer-[:focus:not(:placeholder-shown)]:hidden",
            )}
          >
            {trailing}
          </fieldset>
        )}
      </div>
    </FieldFrame>
  );
}
