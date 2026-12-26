"use client";

import { Field as BaseField } from "@base-ui/react/field";
import { type ComponentProps, useEffect, useImperativeHandle, useRef } from "react";
import { Field, type FieldTexts } from "@/components/ui/field";
import { fieldBox, fieldInput } from "@/components/ui/field-box";
import { cx } from "@/components/ui/lib";
import { useFieldValue } from "@/components/ui/use-field-value";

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
  };

/** 多行文本 TextArea。可以受控，也可以只写 name 放进 <form> */
export function TextArea({
  label,
  description,
  error,
  on = "page",
  value,
  defaultValue,
  onValueChange,
  rows = 4,
  max,
  required,
  disabled,
  readOnly,
  className,
  ref,
  ...rest
}: TextAreaProps) {
  const area = useRef<HTMLTextAreaElement>(null);
  useImperativeHandle(ref, () => area.current as HTMLTextAreaElement);
  const [text, setText] = useFieldValue(value, defaultValue ?? "", area);
  // 页面的脚本还没准备好时，访客可能已经写了几个字
  useEffect(() => setText(area.current?.value ?? ""), [setText]);
  const length = Array.from(text).length;
  const over = max !== undefined && length > max;
  return (
    <Field
      label={label}
      description={description}
      error={error}
      required={required}
      disabled={disabled}
      className={className}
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
        className={cx(
          "grid rounded-ui-xl *:[grid-area:1/1]",
          fieldBox({ on, error: Boolean(error), disabled, readOnly }),
        )}
      >
        {/* 同样的文字垫在下面，把外框撑到放得下的高度 */}
        <div
          aria-hidden
          className="pointer-events-none invisible min-w-0 px-4 py-3 text-ui-lg wrap-break-word whitespace-pre-wrap"
        >
          {text}{" "}
        </div>
        <BaseField.Control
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
          render={<textarea {...rest} rows={rows} />}
          className={cx(
            "h-full resize-none overflow-hidden rounded-[inherit] px-4 py-3",
            fieldInput(on),
          )}
        />
      </div>
    </Field>
  );
}
