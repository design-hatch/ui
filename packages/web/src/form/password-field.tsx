"use client";

import { PasswordFieldPreview as BasePasswordField } from "@base-ui/react/password-field";
import { Eye, EyeOff } from "lucide-react";
import type { ComponentProps } from "react";
import { FieldFrame, type FieldClassNames, type FieldTexts } from "../parts/field-frame.tsx";
import { fieldBox, fieldIcon, fieldInput } from "../parts/field-box.ts";
import { cx, focusRing, mergeClasses } from "../common/lib.ts";

type RootProps = ComponentProps<typeof BasePasswordField.Root>;

export type PasswordFieldProps = Omit<
  ComponentProps<typeof BasePasswordField.Input>,
  keyof FieldTexts | "size" | "style" | "render"
> &
  FieldTexts & {
    disabled?: boolean;
    /**
     * 一开始就显示出来，例如设置新密码，看得见才不容易输错。之后仍然点眼睛切换。
     * 显示着的时候会关掉自动填充，免得浏览器把密码当成普通文字记下来，密码管理器也就不会给出新密码。
     * autoComplete="new-password" 仍然要写，不然脚本接上之前，浏览器可能把旧密码填进来
     */
    defaultRevealed?: boolean;
    /**
     * 点了眼睛、提交或重置表单时触发，第二个参数的 reason 里写着是哪一种。
     * 提交没通过检查、还要接着改时，调它的 cancel()，字就不会藏起来
     */
    onRevealedChange?: RootProps["onRevealedChange"];
    classNames?: FieldClassNames;
  };

/**
 * 密码框 PasswordField：默认隐藏，点右边的眼睛切换，提交表单时自动变回隐藏。
 * 注册和设新密码时传 autoComplete="new-password"，密码管理器才会给出新密码，也不会填进旧的；
 * 要求写在 description 里
 */
export function PasswordField({
  label,
  hideLabel,
  description,
  error,
  required,
  disabled,
  readOnly,
  defaultRevealed,
  onRevealedChange,
  className,
  classNames,
  ...rest
}: PasswordFieldProps) {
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
      <BasePasswordField.Root
        disabled={disabled}
        defaultRevealed={defaultRevealed}
        onRevealedChange={onRevealedChange}
      >
        <div
          className={mergeClasses(
            "flex h-ui-field items-center rounded-ui-xl",
            fieldBox({ error: Boolean(error), disabled, readOnly }),
            classNames?.box,
          )}
        >
          <BasePasswordField.Input
            {...rest}
            required={required}
            readOnly={readOnly}
            className={mergeClasses(
              "h-full rounded-[inherit] pr-2 pl-4",
              fieldInput,
              classNames?.input,
            )}
          />
          <BasePasswordField.Toggle
            aria-label="显示密码"
            className={cx(
              // 两个图标叠在同一格，换的时候不会跳；点按的范围往外扩到 44
              "relative mr-4 grid shrink-0 rounded-ui-xs transition-colors duration-ui-fast *:[grid-area:1/1] after:absolute after:-inset-3",
              fieldIcon(disabled),
              !disabled && "hover:text-ui-text-primary",
              focusRing,
            )}
          >
            <BasePasswordField.ToggleIndicator match="off">
              <EyeOff size={20} />
            </BasePasswordField.ToggleIndicator>
            <BasePasswordField.ToggleIndicator match="on">
              <Eye size={20} />
            </BasePasswordField.ToggleIndicator>
          </BasePasswordField.Toggle>
        </div>
      </BasePasswordField.Root>
    </FieldFrame>
  );
}
