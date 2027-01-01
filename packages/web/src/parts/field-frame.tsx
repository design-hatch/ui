"use client";

import { Field as BaseField } from "@base-ui/react/field";
import type { ReactNode } from "react";
import { cx, mergeClasses } from "../common/lib.ts";
import { StatusIcon } from "../feedback/status-icon.tsx";

/** 几种输入框都有的参数 */
export type FieldTexts = {
  /** 标题，一直显示，不用占位文字代替 */
  label: ReactNode;
  /** 不显示标题，只给读屏念，例如上面的大标题已经写着要填什么 */
  hideLabel?: boolean;
  /** 写在输入框下面，说明怎么填、用来做什么 */
  description?: ReactNode;
  /** 错误文字，出现时替换说明。写清原因和改法，例如“邮箱格式不完整，请检查后重试” */
  error?: ReactNode;
  /** 只用来排布，例如 mt-4。宽度默认撑满 */
  className?: string;
};

export type FieldClassNames = {
  label?: string;
  /** 框：高度、圆角、留白。写了底色会盖住悬停、出错以外的样子 */
  box?: string;
  /** 输入的文字 */
  input?: string;
  /** 框下面的说明和错误文字 */
  note?: string;
};

export type FieldFrameProps = FieldTexts & {
  classNames?: Pick<FieldClassNames, "label" | "note">;
  /** 标题后面加红色星号。读屏从输入框自己的 required 里念 */
  required?: boolean;
  disabled?: boolean;
  name?: string;
  /** 标题那一行的右边，例如“忘记密码”的链接 */
  trailing?: ReactNode;
  /** 说明那一行的右边，例如字数。没有说明时也靠右 */
  aside?: ReactNode;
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
export function FieldFrame({
  label,
  hideLabel = false,
  required = false,
  disabled = false,
  name,
  description,
  error,
  trailing,
  aside,
  onLabelClick,
  labelId,
  messageId,
  className,
  classNames,
  children,
}: FieldFrameProps) {
  const custom = onLabelClick !== undefined;
  const message = "mt-1.5 min-w-0 flex-1 wrap-anywhere";
  const title = (
    <BaseField.Label
      id={labelId}
      nativeLabel={!custom}
      render={custom ? <div /> : undefined}
      onClick={onLabelClick}
      className={
        hideLabel
          ? "sr-only"
          : mergeClasses(
              "mb-1.5 flex w-fit max-w-full gap-0.5 text-ui-md font-ui-medium",
              disabled ? "text-ui-text-disabled" : "text-ui-text-primary",
              classNames?.label,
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
  );
  return (
    <BaseField.Root
      name={name}
      disabled={disabled}
      invalid={Boolean(error)}
      // relative：不然只给读屏念的文字会把长页面撑高
      className={mergeClasses("relative flex w-full min-w-0 flex-col", className)}
    >
      {trailing ? (
        <div className="flex items-baseline justify-between gap-3">
          {title}
          <div className="mb-1.5 ml-auto shrink-0 text-ui-md">{trailing}</div>
        </div>
      ) : (
        title
      )}
      {children}
      <div className="flex text-ui-sm">
        {/* 一直在页面里，错误放进来时读屏才会念。说明不放进来：倒计时这类会一直变 */}
        <div aria-live="polite" className={cx("min-w-0", Boolean(error) && "flex-1")}>
          {error && (
            <BaseField.Error
              match
              id={messageId}
              className={mergeClasses(
                "flex items-start gap-1 text-ui-error-text",
                message,
                classNames?.note,
              )}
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
            className={mergeClasses(
              message,
              disabled ? "text-ui-text-disabled" : "text-ui-text-secondary",
              classNames?.note,
            )}
          >
            {description}
          </BaseField.Description>
        )}
        {aside && <div className="mt-1.5 ml-auto shrink-0 pl-1">{aside}</div>}
      </div>
    </BaseField.Root>
  );
}
