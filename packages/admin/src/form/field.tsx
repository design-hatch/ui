/* 表单项 Field：标签、说明、错误，和里面的控件关联好 */

"use client";

import { Field as BaseField } from "@base-ui/react/field";
import { CircleQuestionMark } from "lucide-react";
import { type ReactNode, useContext } from "react";
import { cx, focusOuter, mergeClasses } from "../common/lib.ts";
import { StatusIcon } from "../feedback/status-icon.tsx";
import { Tooltip } from "../feedback/tooltip.tsx";
import { Disabled, useDisabled } from "../parts/disabled.ts";
import { FieldError, InField, useFieldError } from "../parts/field-context.ts";

export type FieldClassNames = {
  /** 标题那一行。标签在左边时宽 96，字多的表单在这里改宽 */
  heading?: string;
  label?: string;
  /** 控件和下面的说明 */
  content?: string;
  description?: string;
  error?: string;
};

export type FieldProps = {
  label: ReactNode;
  /** 标签只给读屏念，例如旁边已经有标题。标题那一行的别的也不显示 */
  hideLabel?: boolean;
  /** 单列表单用 top；字段短而多的设置页用 left */
  layout?: "top" | "left";
  required?: boolean;
  /** 大多数都要填、只有几项可以不填时，给可以不填的标上 */
  optional?: boolean;
  optionalText?: string;
  /** 解释这一项是什么，悬停问号时出现。要不要填、怎么填写在 description 里 */
  help?: string;
  /** 标题行的右边，例如“忘记密码”。标签在左边时没有地方放，不显示 */
  trailing?: ReactNode;
  description?: ReactNode;
  /** 错误文字，出现时替换说明。写怎么改，例如“请输入完整的邮箱地址” */
  error?: string;
  /** 提交时用的字段名 */
  name?: string;
  /** 里面的控件都跟着禁用，不用再一个个传 */
  disabled?: boolean;
  /** 一个控件：文本框、下拉选择、开关等。应用自己写的控件用 useField 接上 */
  children: ReactNode;
  className?: string;
  classNames?: FieldClassNames;
};

/** 表单项 Field：包住任意控件，标签、说明、错误会和它关联好，点标签等于点控件，读屏也会一起念 */
export function Field({
  label,
  hideLabel = false,
  layout = "top",
  required = false,
  optional = false,
  optionalText = "选填",
  help,
  trailing,
  description,
  error,
  name,
  disabled: own,
  children,
  className,
  classNames = {},
}: FieldProps) {
  const disabled = useDisabled(own);
  const top = layout === "top";
  return (
    <BaseField.Root
      name={name}
      disabled={disabled}
      invalid={Boolean(error)}
      className={mergeClasses("flex min-w-0", top ? "flex-col gap-1.5" : "gap-3", className)}
    >
      <div
        className={mergeClasses(
          "flex shrink-0 items-center gap-1",
          hideLabel ? "sr-only" : !top && "h-ui-control-sm w-24 justify-end",
          classNames.heading,
        )}
      >
        {/* relative：不然看不见的“（必填）”会把长页面撑高 */}
        <BaseField.Label
          className={mergeClasses(
            "relative flex min-w-0 gap-1 text-ui-md font-ui-medium text-ui-text-primary",
            classNames.label,
          )}
        >
          {required && (
            <span className="text-ui-error-text" aria-hidden>
              *
            </span>
          )}
          {label}
          {required && <span className="sr-only">（必填）</span>}
        </BaseField.Label>
        {!hideLabel && (
          <>
            {help && (
              <Tooltip label={help}>
                <button
                  type="button"
                  aria-label={typeof label === "string" ? `${label}的说明` : "说明"}
                  className={cx("rounded-ui-full text-ui-text-tertiary", focusOuter)}
                >
                  <CircleQuestionMark size={14} />
                </button>
              </Tooltip>
            )}
            {optional && <span className="text-ui-xs text-ui-text-tertiary">{optionalText}</span>}
            {top && trailing && (
              // -my-1：放小按钮时，标题行不比旁边的表单项高
              <div className="-my-1 ml-auto flex shrink-0 items-center gap-2 pl-2 text-ui-sm text-ui-text-secondary">
                {trailing}
              </div>
            )}
          </>
        )}
      </div>
      <div
        className={mergeClasses(
          "flex min-w-0 flex-col gap-1",
          !top && "flex-1",
          classNames.content,
        )}
      >
        <InField value={true}>
          <Disabled value={disabled}>
            <FieldError value={Boolean(error)}>{children}</FieldError>
          </Disabled>
        </InField>
        {error ? (
          <BaseField.Error
            match
            className={mergeClasses("flex gap-1 text-ui-xs text-ui-error-text", classNames.error)}
          >
            <StatusIcon tone="error" size={16} className="mt-px" />
            {error}
          </BaseField.Error>
        ) : (
          description && (
            <BaseField.Description
              className={mergeClasses("text-ui-xs text-ui-text-secondary", classNames.description)}
            >
              {description}
            </BaseField.Description>
          )
        )}
      </div>
    </BaseField.Root>
  );
}

export type UseFieldResult = {
  /** 现在要不要标红 */
  error: boolean;
  disabled: boolean;
  /** 是不是放在表单项里。在里面时，标签和错误文字由表单项写，自己不用再写一份 */
  inside: boolean;
};

/**
 * 应用自己写的控件跟着外面的 Field 报错、禁用。自己也收 error、disabled 的传进来，
 * 自己的 error 优先，禁用有一个就算。控件本身用 Base UI 的 Field.Control 画，标签和错误才会关联好
 */
export function useField(own: { error?: boolean; disabled?: boolean } = {}): UseFieldResult {
  const error = useFieldError(own.error);
  const disabled = useDisabled(own.disabled);
  return { error, disabled, inside: useContext(InField) };
}
