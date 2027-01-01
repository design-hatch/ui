"use client";

import { Field } from "@base-ui/react/field";
import type { ReactNode } from "react";

/** 写在真正的控件上，读屏念的标题、说明和错误才对得上。外面没有 Field 时都是 undefined */
export type FieldNames = {
  "aria-labelledby": string | undefined;
  "aria-describedby": string | undefined;
};

export type FieldProxyProps = {
  value: string;
  name?: string;
  /** 空着时浏览器不让提交，焦点由 onFocus 转过去 */
  required?: boolean;
  disabled: boolean;
  /** 点了标题：把焦点放到真正的控件上 */
  onFocus: () => void;
  children: (names: FieldNames) => ReactNode;
};

/**
 * 快捷键录入、颜色框这类不是输入框的控件，用它接到外面的 Field 上：放一个看不见的输入框，
 * 点标题时由它把焦点转过来，在 <form> 里也由它带上值。外面要有一个 relative
 */
export function FieldProxy({
  value,
  name,
  required,
  disabled,
  onFocus,
  children,
}: FieldProxyProps) {
  return (
    <Field.Control
      value={value}
      name={name}
      required={required}
      disabled={disabled}
      render={({ "aria-labelledby": labelledBy, "aria-describedby": describedBy, ...props }) => (
        <>
          <textarea
            {...props}
            // 不能写 readOnly：只读的不参加必填检查
            autoComplete="off"
            aria-hidden
            tabIndex={-1}
            onFocus={onFocus}
            className="sr-only"
          />
          {children({ "aria-labelledby": labelledBy, "aria-describedby": describedBy })}
        </>
      )}
    />
  );
}
