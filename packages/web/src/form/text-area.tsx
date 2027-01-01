"use client";

import { Field as BaseField } from "@base-ui/react/field";
import { type ComponentProps, useImperativeHandle, useLayoutEffect, useRef } from "react";
import { FieldFrame, type FieldClassNames, type FieldTexts } from "../parts/field-frame.tsx";
import { fieldBox, fieldInput } from "../parts/field-box.ts";
import { cx, mergeClasses } from "../common/lib.ts";
import { useFieldValue } from "@ui/base-web/field-value";

export type TextAreaProps = Omit<
  ComponentProps<"textarea">,
  keyof FieldTexts | "style" | "value" | "defaultValue" | "children"
> &
  FieldTexts & {
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    /** 最少显示几行，内容变多时向下撑开 */
    rows?: number;
    /** 最多多少字，写了就显示字数，超出后变红。不截断，由提交时的检查报错 */
    max?: number;
    classNames?: FieldClassNames;
  };

/** 多行文本 TextArea。可以受控，也可以只写 name 放进 <form> */
export function TextArea({
  label,
  hideLabel,
  description,
  error,
  value,
  defaultValue,
  onValueChange,
  rows = 4,
  max,
  required,
  disabled,
  readOnly,
  className,
  classNames,
  ref,
  ...rest
}: TextAreaProps) {
  const area = useRef<HTMLTextAreaElement>(null);
  useImperativeHandle(ref, () => area.current as HTMLTextAreaElement, []);
  const [text, setText] = useFieldValue(value, defaultValue ?? "", area);
  // 不受控时以输入框里的为准：脚本接上之前写的字不会触发 onValueChange，服务端写回来的 \r\n 会变成 \n
  useLayoutEffect(() => {
    const written = area.current?.value ?? "";
    if (value === undefined && written !== text) setText(written);
  });
  const length = Array.from(text).length;
  const over = max !== undefined && length > max;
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
      aside={
        max !== undefined && (
          <>
            <span
              className={cx(
                "font-ui-number",
                error || over ? "text-ui-error-text" : "text-ui-text-tertiary",
              )}
            >
              {length}/{max}
            </span>
            <span aria-live="polite" className="sr-only">
              {over && `已经超过 ${max} 字`}
            </span>
          </>
        )
      }
    >
      <div
        className={mergeClasses(
          "grid rounded-ui-xl *:[grid-area:1/1]",
          fieldBox({ error: Boolean(error), disabled, readOnly }),
          classNames?.box,
        )}
      >
        {/* 同样的文字垫在下面，把外框撑到放得下的高度 */}
        <div
          aria-hidden
          className={mergeClasses(
            "min-w-0 px-4 py-3 text-ui-lg wrap-break-word whitespace-pre-wrap",
            classNames?.input,
            "pointer-events-none invisible",
          )}
        >
          {text}{" "}
        </div>
        <BaseField.Control
          {...(rest as ComponentProps<typeof BaseField.Control>)}
          ref={area}
          value={value}
          defaultValue={defaultValue}
          onValueChange={(next) => {
            setText(next);
            onValueChange?.(next);
          }}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          render={<textarea rows={rows} />}
          className={mergeClasses(
            "h-full resize-none overflow-hidden rounded-[inherit] px-4 py-3",
            fieldInput,
            classNames?.input,
          )}
        />
      </div>
    </FieldFrame>
  );
}
