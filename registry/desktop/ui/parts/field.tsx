"use client";

import { Field as BaseField } from "@base-ui/react/field";
import type { ReactNode } from "react";
import { cx } from "@/components/ui/lib";
import type { Surface } from "@/components/ui/parts/field-box";
import { StatusIcon } from "@/components/ui/status-icon";

/** 带标题的表单控件都有的参数 */
export type FieldTexts = {
  /** 标题，一直显示，不用占位文字代替 */
  label: ReactNode;
  /** 看不见标题，只给读屏念。旁边已经写着，或者整个窗口就一个输入框时用 */
  labelHidden?: boolean;
  /** 放在标题那一行的右边，例如“忘记密码”的链接 */
  labelEnd?: ReactNode;
  /** 写在下面，说明怎么填、用来做什么 */
  description?: ReactNode;
  /** 错误文字，出现时替换说明。写清原因和改法，例如“名称不能包含斜杠” */
  error?: ReactNode;
  /** 标题后面加红色星号 */
  required?: boolean;
  /** 框放在哪种底上：白卡片、对话框里用 panel，直接放在窗口底色上用 page。没有框的不收 */
  on?: Surface;
  /** 只用来排布，例如 w-60。不写时占满一行 */
  className?: string;
};

/** 出错的那一行：红色的图标和文字 */
export const ErrorText = ({ children }: { children: ReactNode }) => (
  <span className="flex min-w-0 items-start gap-1 text-ui-xs text-ui-error-text">
    <StatusIcon tone="error" size={16} className="mt-px" />
    <span className="min-w-0 wrap-anywhere">{children}</span>
  </span>
);

type FieldProps = Omit<FieldTexts, "on"> & {
  disabled?: boolean;
  /** 写在说明那一行的右边，例如字数 */
  aside?: ReactNode;
  /** 标题、内容和说明隔多远：输入框是 6，一组选项是 8 */
  gap?: 6 | 8;
  /** 里面不是原生的输入框时传，例如选择框、一组选项：点了标题焦点去哪 */
  onLabelClick?: () => void;
  /** 标题和下面那一行的 id。里面放的不是 Base UI 的控件时，用它们自己关联 */
  labelId?: string;
  messageId?: string;
  children: ReactNode;
};

/**
 * 表单控件的外层：上面是标题，下面是说明或错误。里面放 Base UI 的控件时，点标题等于点控件，
 * 读屏会念标题、说明和错误；错误出现时马上念出来
 */
export function Field({
  label,
  labelHidden = false,
  labelEnd,
  description,
  error,
  required = false,
  disabled = false,
  aside,
  gap = 6,
  onLabelClick,
  labelId,
  messageId,
  className,
  children,
}: FieldProps) {
  const custom = onLabelClick !== undefined;
  const below = gap === 6 ? "mt-1.5" : "mt-2";
  return (
    <BaseField.Root
      disabled={disabled}
      invalid={Boolean(error)}
      // relative：不然只给读屏念的文字会把外面撑出滚动条
      className={cx("relative flex min-w-0 flex-col", className)}
    >
      <div
        className={cx(
          "flex items-baseline gap-2",
          (!labelHidden || Boolean(labelEnd)) && (gap === 6 ? "mb-1.5" : "mb-2"),
        )}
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
                  "flex w-fit min-w-0 cursor-default gap-0.5 text-ui-sm font-medium",
                  disabled
                    ? "text-ui-text-disabled"
                    : "text-ui-text-primary in-[fieldset:disabled]:text-ui-text-disabled",
                )
          }
        >
          <span className="min-w-0 wrap-anywhere">{label}</span>
          {required && (
            <span
              aria-hidden
              className={disabled ? "" : "text-ui-error-text in-[fieldset:disabled]:text-inherit"}
            >
              *
            </span>
          )}
        </BaseField.Label>
        {/* 往外让 4：放链接、小按钮时不把这一行撑高，和旁边的框才对得齐 */}
        {labelEnd && <div className="-my-1 ml-auto shrink-0 text-ui-sm">{labelEnd}</div>}
      </div>
      {children}
      <div className="flex text-ui-xs">
        {/* 一直在页面里，错误放进来时读屏才会念。说明不放进来：倒计时这类会一直变 */}
        <div aria-live="polite" className={cx("min-w-0", Boolean(error) && "flex-1")}>
          {error && (
            <BaseField.Error match id={messageId} className={below}>
              <ErrorText>{error}</ErrorText>
            </BaseField.Error>
          )}
        </div>
        {!error && description && (
          <BaseField.Description
            id={messageId}
            // 默认是 <p>，里面不能放列表
            render={<div />}
            className={cx(
              "min-w-0 flex-1 wrap-anywhere",
              below,
              disabled
                ? "text-ui-text-disabled"
                : "text-ui-text-secondary in-[fieldset:disabled]:text-ui-text-disabled",
            )}
          >
            {description}
          </BaseField.Description>
        )}
        {aside && <div className={cx("ml-auto shrink-0 pl-1", below)}>{aside}</div>}
      </div>
    </BaseField.Root>
  );
}
