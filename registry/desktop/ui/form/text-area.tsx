"use client";

import { Field as BaseField } from "@base-ui/react/field";
import { type ComponentProps, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { cx, thinScroll } from "@/components/ui/lib";
import { Field, type FieldTexts } from "@/components/ui/parts/field";
import { fieldBox, fieldInput, focusFieldInput } from "@/components/ui/parts/field-box";
import { useFieldValue } from "@/components/ui/parts/use-field-value";
import { usePointerDrag } from "@/components/ui/parts/use-pointer-drag";

export type TextAreaProps = Omit<
  ComponentProps<"textarea">,
  keyof FieldTexts | "style" | "value" | "defaultValue" | "children"
> &
  FieldTexts & {
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    /** 按预计内容给几行，不写时整个框高 96。右下角可以往下拖高 */
    rows?: number;
    /** 最多多少字。写到八成变成警告色，超出后变红、写明超了几个字。不截断，提交时自己再检查。只读时不显示字数 */
    max?: number;
  };

/** 整个框最矮多高，拖动时也不会更矮 */
const LOWEST = 96;

/** 多行文本 TextArea。可以受控，也可以只写 name 放进 <form>，ref 是那个 <textarea> */
export function TextArea({
  label,
  labelHidden,
  labelEnd,
  description,
  error,
  required,
  on,
  className,
  value,
  defaultValue,
  onValueChange,
  rows,
  max,
  disabled,
  readOnly,
  onCompositionStart,
  onCompositionEnd,
  ref,
  ...rest
}: TextAreaProps) {
  const area = useRef<HTMLTextAreaElement>(null);
  useImperativeHandle(ref, () => area.current as HTMLTextAreaElement, []);
  const [text, setText] = useFieldValue(value, defaultValue ?? "", area);
  // 不受控时以输入框里的为准：外面可能直接改了它
  useLayoutEffect(() => {
    const written = area.current?.value ?? "";
    if (value === undefined && written !== text) setText(written);
  });

  /** 开始打拼音时的字数。没选完的字母不算，不然快写满时会闪一下红 */
  const [held, setHeld] = useState<number>();
  const length = held ?? Array.from(text).length;
  // 只读的改不了，不数字数，也不说超了几个
  const counted = max !== undefined && !readOnly;
  const over = counted ? length - max : 0;
  const wrong = error || (over > 0 && `超出 ${over} 个字`);

  const box = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();
  const drag = usePointerDrag<{ from: number; before: number | undefined }>({
    instant: true,
    onMove: ({ from }, at, start) => setHeight(Math.max(LOWEST, from + at.y - start.y)),
    onDrop: () => {},
    onCancel: ({ before }) => setHeight(before),
  });

  return (
    <Field
      label={label}
      labelHidden={labelHidden}
      labelEnd={labelEnd}
      description={description}
      error={wrong}
      required={required}
      disabled={disabled}
      className={className}
      aside={
        counted && (
          <span
            className={cx(
              "font-ui-number",
              disabled
                ? "text-ui-text-disabled"
                : cx(
                    "in-[fieldset:disabled]:text-ui-text-disabled",
                    wrong
                      ? "text-ui-error-text"
                      : length >= max * 0.8
                        ? "text-ui-warning-text"
                        : "text-ui-text-tertiary",
                  ),
            )}
          >
            {length}/{max}
          </span>
        )
      }
    >
      <div
        ref={box}
        onMouseDown={focusFieldInput}
        style={{ height, minHeight: LOWEST }}
        className={cx(
          "rounded-ui-md pt-2 pr-1 pb-3 pl-3",
          fieldBox({ on, error: Boolean(wrong), disabled, readOnly }),
        )}
      >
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
          render={
            <textarea
              rows={rows ?? 1}
              onCompositionStart={(event) => {
                setHeld(length);
                onCompositionStart?.(event);
              }}
              onCompositionEnd={(event) => {
                setHeld(undefined);
                onCompositionEnd?.(event);
              }}
            />
          }
          className={cx("resize-none overscroll-contain", fieldInput(), thinScroll)}
        />
        {!disabled && (
          <span
            aria-hidden
            onPointerDown={(event) => {
              const from = box.current?.offsetHeight ?? LOWEST;
              drag.press(event, { from, before: height });
            }}
            // 点在角上不算点输入框
            onMouseDown={(event) => {
              event.stopPropagation();
              event.preventDefault();
            }}
            className="absolute right-0 bottom-0 cursor-ns-resize touch-none p-1 text-ui-text-tertiary in-[fieldset:disabled]:hidden"
          >
            <svg viewBox="0 0 8 8" className="block size-2" fill="none" stroke="currentColor">
              <path d="M7.5 0.5L0.5 7.5M7.5 4L4 7.5" strokeLinecap="round" />
            </svg>
          </span>
        )}
      </div>
    </Field>
  );
}
