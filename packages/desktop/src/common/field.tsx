"use client";

import { type ReactNode, useId, useRef } from "react";
import { FieldFrame, type FieldPartClassNames } from "../parts/field-frame.tsx";

export type FieldProps = {
  /** 标题，一直显示 */
  label: ReactNode;
  /** 看不见标题，只给读屏念。旁边已经写着时用 */
  hideLabel?: boolean;
  /** 标题那一行的右边，例如一个小按钮 */
  trailing?: ReactNode;
  /** 写在下面，说明怎么填、用来做什么 */
  description?: ReactNode;
  /** 错误文字，出现时替换说明 */
  error?: ReactNode;
  /** 标题后面加红色星号 */
  required?: boolean;
  /** 标题和说明变淡，里面的控件也跟着禁用 */
  disabled?: boolean;
  /** 最外层，例如 w-60。不写时占满一行 */
  className?: string;
  classNames?: FieldPartClassNames;
  children: ReactNode;
};

const CONTROLS =
  "input, textarea, select, button, a[href], [tabindex]:not([tabindex='-1']), [contenteditable=true]";

/**
 * 表单项 Field：标题在上，说明和报错在下，中间放自己拼的内容，例如拖放区、一排标签、滑块加按钮。
 * 点标题时焦点到里面第一个能用的控件上，读屏进到里面时会念标题。TextField 这些自己就带标题，不用再套
 */
export function Field({ trailing, required, disabled, label, children, ...rest }: FieldProps) {
  const id = useId();
  const box = useRef<HTMLFieldSetElement>(null);
  const { description, error } = rest;
  return (
    <FieldFrame
      {...rest}
      label={
        <>
          {label}
          {/* 一组没有“必填”这个属性，写成字读屏才念得到 */}
          {required && <span className="sr-only">（必填）</span>}
        </>
      }
      labelTrailing={trailing}
      required={required}
      disabled={disabled}
      gap={8}
      labelId={`${id}-label`}
      messageId={`${id}-message`}
      onLabelClick={() =>
        Array.from(box.current?.querySelectorAll<HTMLElement>(CONTROLS) ?? [])
          .find((control) => !control.matches(":disabled, [aria-disabled=true]"))
          ?.focus()
      }
    >
      <fieldset
        ref={box}
        disabled={disabled}
        aria-labelledby={`${id}-label`}
        aria-describedby={error || description ? `${id}-message` : undefined}
        className="min-w-0"
      >
        {children}
      </fieldset>
    </FieldFrame>
  );
}
