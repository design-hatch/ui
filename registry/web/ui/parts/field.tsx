"use client";

import { Field as BaseField } from "@base-ui/react/field";
import type { ReactNode } from "react";
import type { Surface } from "@/components/ui/field-box";
import { cx } from "@/components/ui/lib";
import { StatusIcon } from "@/components/ui/status-icon";

/** 几种输入框都有的参数 */
export type FieldTexts = {
  /** 标题，一直显示，不用占位文字代替 */
  label: ReactNode;
  /** 写在输入框下面，说明怎么填、用来做什么 */
  description?: ReactNode;
  /** 错误文字，出现时替换说明。写清原因和改法，例如“邮箱格式不完整，请检查后重试” */
  error?: ReactNode;
  /** 放在哪种底上：页面底色用 page，白色面板、卡片和对话框里用 panel，不然看不出边界 */
  on?: Surface;
  /** 只用来排布，例如 mt-4。宽度默认撑满 */
  className?: string;
};

type FieldProps = Omit<FieldTexts, "on"> & {
  /** 看不见标题，只给读屏念 */
  labelHidden?: boolean;
  /** 标题后面加红色星号。读屏从输入框自己的 required 里念 */
  required?: boolean;
  disabled?: boolean;
  name?: string;
  /** 写在说明右边，例如字数 */
  aside?: ReactNode;
  /** 说明离输入框多远 */
  gap?: 6 | 8;
  /** 里面的控件不能用原生的 <label> 时传：点标题时自己决定焦点去哪 */
  onLabelClick?: () => void;
  /** 标题和下面那行字的 id。里面放的不是 Base UI 的控件时，用它们自己关联 */
  labelId?: string;
  messageId?: string;
  children: ReactNode;
};

/**
 * 输入框的外层：上面是标题，下面是说明或错误。里面放 Base UI 的控件时，点标题等于点控件，
 * 读屏会念标题、说明和错误；错误出现时马上念出来
 */
export function Field({
  label,
  labelHidden = false,
  required = false,
  disabled = false,
  name,
  description,
  error,
  aside,
  gap = 6,
  onLabelClick,
  labelId,
  messageId,
  className,
  children,
}: FieldProps) {
  const custom = onLabelClick !== undefined;
  const top = gap === 6 ? "mt-1.5" : "mt-2";
  const message = cx("min-w-0 flex-1 wrap-anywhere", top);
  return (
    <BaseField.Root
      name={name}
      disabled={disabled}
      invalid={Boolean(error)}
      // relative：不然只给读屏念的文字会把长页面撑高
      className={cx("relative flex w-full min-w-0 flex-col", className)}
    >
      <BaseField.Label
        id={labelId}
        nativeLabel={!custom}
        render={custom ? <div /> : undefined}
        onClick={onLabelClick}
        className={
          labelHidden
            ? "sr-only"
            : cx(
                "mb-1.5 flex w-fit max-w-full gap-0.5 text-ui-md font-medium",
                disabled ? "text-ui-text-disabled" : "text-ui-text-primary",
              )
        }
      >
        <span className="min-w-0 wrap-anywhere">{label}</span>
        {required && (
          <span aria-hidden className="text-ui-error-text">
            *
          </span>
        )}
      </BaseField.Label>
      {children}
      <div className="flex text-ui-sm">
        {/* 一直在页面里，错误放进来时读屏才会念。说明不放进来：倒计时这类会一直变 */}
        <div aria-live="polite" className={cx("min-w-0", Boolean(error) && "flex-1")}>
          {error && (
            <BaseField.Error
              match
              id={messageId}
              className={cx("flex items-start gap-1 text-ui-error-text", message)}
            >
              <StatusIcon tone="error" size={16} className="mt-0.5" />
              <span className="min-w-0">{error}</span>
            </BaseField.Error>
          )}
        </div>
        {!error && description && (
          <BaseField.Description
            id={messageId}
            // 默认是 <p>，里面不能放列表
            render={<div />}
            className={cx(message, disabled ? "text-ui-text-disabled" : "text-ui-text-secondary")}
          >
            {description}
          </BaseField.Description>
        )}
        {aside && <div className={cx("ml-auto shrink-0 pl-1", top)}>{aside}</div>}
      </div>
    </BaseField.Root>
  );
}
