"use client";

import { PasswordFieldPreview as BasePasswordField } from "@base-ui/react/password-field";
import { Eye, EyeOff } from "lucide-react";
import type { ComponentProps } from "react";
import {
  fieldAside,
  fieldBox,
  fieldInput,
  type FieldSize,
  focusFieldInput,
} from "../parts/field-box.ts";
import { useDisabled } from "../parts/disabled.ts";
import { useFieldError } from "../parts/field-context.ts";
import { cx, focusOuter, type IconComponent, mergeClasses } from "../common/lib.ts";

export type PasswordFieldProps = Omit<
  ComponentProps<typeof BasePasswordField.Input>,
  "size" | "className" | "style" | "render"
> & {
  /** 登录这类独立页面用 lg */
  size?: Exclude<FieldSize, "sm">;
  /** 前面的图标 */
  icon?: IconComponent;
  /** 一开始就显示出来，例如设置新密码，看得见才不容易输错。之后仍然点眼睛切换 */
  defaultRevealed?: boolean;
  /**
   * 点了眼睛、或者提交表单时触发，第二个参数的 reason 里写着是哪一种。
   * 提交没通过检查、还要接着改时，调它的 cancel()，字就不会藏起来
   */
  onRevealedChange?: ComponentProps<typeof BasePasswordField.Root>["onRevealedChange"];
  /** 放在表单项里不用传，跟着表单项的错误走 */
  error?: boolean;
  disabled?: boolean;
  /** 只用来排布，例如 w-60 */
  className?: string;
};

/**
 * 密码框 PasswordField：默认隐藏，点右侧的眼睛切换，提交表单时自动变回隐藏。
 * 注册和改密码时传 autoComplete="new-password"，密码管理器才会给出新密码
 */
export function PasswordField({
  size = "md",
  icon: Icon,
  defaultRevealed,
  onRevealedChange,
  error,
  disabled: own,
  readOnly,
  className,
  ...rest
}: PasswordFieldProps) {
  const disabled = useDisabled(own);
  const invalid = useFieldError(error);
  return (
    <BasePasswordField.Root
      disabled={disabled}
      defaultRevealed={defaultRevealed}
      onRevealedChange={onRevealedChange}
    >
      <BasePasswordField.Group
        onMouseDown={focusFieldInput}
        className={mergeClasses(
          "cursor-text",
          fieldBox({ size, error: invalid, disabled, readOnly }),
          className,
        )}
      >
        {Icon && <Icon size={16} className={fieldAside(disabled)} />}
        <BasePasswordField.Input
          {...rest}
          readOnly={readOnly}
          aria-invalid={invalid || undefined}
          className={fieldInput}
        />
        <BasePasswordField.Toggle
          aria-label="显示密码"
          className={cx(
            // 两个图标叠在同一格，换的时候不会跳
            "relative grid rounded-ui-xs *:[grid-area:1/1] transition-colors duration-ui-fast after:absolute after:-inset-2",
            fieldAside(disabled),
            !disabled && "hover:text-ui-text-primary",
            focusOuter,
          )}
        >
          <BasePasswordField.ToggleIndicator match="off">
            <EyeOff size={16} />
          </BasePasswordField.ToggleIndicator>
          <BasePasswordField.ToggleIndicator match="on">
            <Eye size={16} />
          </BasePasswordField.ToggleIndicator>
        </BasePasswordField.Toggle>
      </BasePasswordField.Group>
    </BasePasswordField.Root>
  );
}
