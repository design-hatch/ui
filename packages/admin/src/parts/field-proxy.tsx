"use client";

import { Field } from "@base-ui/react/field";
import type { ReactNode } from "react";

/** 写在真正的控件上，读屏念的标题、说明和错误才对得上。没有放在表单项里时都是 undefined */
export type FieldNames = {
  "aria-labelledby": string | undefined;
  "aria-describedby": string | undefined;
};

export type FieldProxyProps = {
  value: string;
  name?: string;
  disabled: boolean;
  /** 点了标题：把焦点放到真正的控件上 */
  onFocus: () => void;
  children: (names: FieldNames) => ReactNode;
};

/**
 * 编辑区、颜色框这类不是输入框的控件，用它接到表单项上：放一个看不见的输入框，点标题时由它把焦点转过来，
 * 在 <form> 里也由它带上值。外面要有一个 relative
 */
export function FieldProxy({ value, name, disabled, onFocus, children }: FieldProxyProps) {
  return (
    <Field.Control
      value={value}
      name={name}
      disabled={disabled}
      render={({ "aria-labelledby": labelledBy, "aria-describedby": describedBy, ...props }) => (
        <>
          <textarea
            {...props}
            readOnly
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
