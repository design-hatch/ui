"use client";

import { Field } from "@base-ui/react/field";
import { CircleQuestionMark } from "lucide-react";
import type { ReactNode } from "react";
import { FormItemDisabled, FormItemError, InFormItem } from "../parts/form-item-context.ts";
import { cx, focusOuter, mergeClasses } from "../common/lib.ts";
import { StatusIcon } from "../feedback/status-icon.tsx";
import { Tooltip } from "../feedback/tooltip.tsx";

export type FormItemProps = {
  label: string;
  /** 单列表单用 top；字段短而多的设置页用 left */
  layout?: "top" | "left";
  required?: boolean;
  /** 大多数都要填、只有几项可以不填时，给可以不填的标上 */
  optional?: boolean;
  /** 解释这一项是什么，悬停问号时出现。要不要填、怎么填写在 description 里 */
  help?: string;
  description?: ReactNode;
  /** 错误文字，出现时替换说明。写怎么改，例如“请输入完整的邮箱地址” */
  error?: string;
  /** 提交时用的字段名 */
  name?: string;
  disabled?: boolean;
  /** 一个控件：文本框、下拉选择、开关等 */
  children: ReactNode;
  className?: string;
};

/** 表单项 FormItem：包住任意控件，标签、说明、错误会和它关联好，点标签等于点控件，读屏也会一起念 */
export function FormItem({
  label,
  layout = "top",
  required = false,
  optional = false,
  help,
  description,
  error,
  name,
  disabled,
  children,
  className,
}: FormItemProps) {
  return (
    <Field.Root
      name={name}
      disabled={disabled}
      invalid={Boolean(error)}
      className={mergeClasses(
        "flex min-w-0",
        layout === "top" ? "flex-col gap-1.5" : "gap-3",
        className,
      )}
    >
      <div
        className={cx(
          "flex shrink-0 items-center gap-1",
          layout === "left" && "h-8 w-24 justify-end",
        )}
      >
        {/* relative：不然看不见的“（必填）”会把长页面撑高 */}
        <Field.Label className="relative flex min-w-0 gap-1 text-ui-md font-ui-medium text-ui-text-primary">
          {required && (
            <span className="text-ui-error-text" aria-hidden>
              *
            </span>
          )}
          {label}
          {required && <span className="sr-only">（必填）</span>}
        </Field.Label>
        {help && (
          <Tooltip label={help}>
            <button
              type="button"
              aria-label={`${label}的说明`}
              className={cx("rounded-ui-full text-ui-text-tertiary", focusOuter)}
            >
              <CircleQuestionMark size={14} />
            </button>
          </Tooltip>
        )}
        {optional && <span className="text-ui-xs text-ui-text-tertiary">选填</span>}
      </div>
      <div className={cx("flex min-w-0 flex-col gap-1", layout === "left" && "flex-1")}>
        <InFormItem.Provider value={true}>
          <FormItemDisabled.Provider value={Boolean(disabled)}>
            <FormItemError.Provider value={Boolean(error)}>{children}</FormItemError.Provider>
          </FormItemDisabled.Provider>
        </InFormItem.Provider>
        {error ? (
          <Field.Error match className="flex gap-1 text-ui-xs text-ui-error-text">
            <StatusIcon tone="error" size={16} className="mt-px" />
            {error}
          </Field.Error>
        ) : (
          description && (
            <Field.Description className="text-ui-xs text-ui-text-secondary">
              {description}
            </Field.Description>
          )
        )}
      </div>
    </Field.Root>
  );
}
