"use client";

import { Field } from "@base-ui/react/field";
import type { ComponentProps } from "react";
import { fieldBox, fieldInput } from "../parts/field-box.ts";
import { useDisabled } from "../parts/disabled.ts";
import { useFieldError } from "../parts/field-context.ts";
import { cx, mergeClasses } from "../common/lib.ts";

export type TextAreaProps = Omit<ComponentProps<"textarea">, "className" | "style" | "value"> & {
  value: string;
  onValueChange: (value: string) => void;
  /** 按预计内容给几行，不传时整个框高 96。右下角可以拖动调整 */
  rows?: number;
  /** 最多多少字。写到八成时出现计数，位置一直留着，出现时框不会变高。超过了不截断，由提交时的检查报错 */
  max?: number;
  error?: boolean;
  /** 改外框 */
  className?: string;
  classNames?: { input?: string };
};

/** 多行文本 TextArea */
export function TextArea({
  value,
  onValueChange,
  rows,
  max,
  error,
  disabled: own,
  className,
  classNames,
  ...rest
}: TextAreaProps) {
  const disabled = useDisabled(own);
  const invalid = useFieldError(error);
  const length = Array.from(value).length;
  return (
    <div
      className={mergeClasses(
        // 拖的是整个框，计数跟着留在右下角
        "flex min-h-18 min-w-0 flex-col gap-1 overflow-hidden text-ui-md",
        rows === undefined && "h-24",
        disabled ? "resize-none" : "resize-y",
        fieldBox({ error: invalid, disabled }),
        className,
      )}
    >
      <Field.Control
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        render={<textarea {...rest} rows={rows} />}
        className={mergeClasses(
          fieldInput,
          "min-h-0 resize-none px-3 pt-2",
          // 下面有计数时，底部的留白在计数那里
          max === undefined && "pb-2",
          classNames?.input,
        )}
      />
      {max !== undefined && (
        <span
          className={cx(
            "self-end px-3 pb-2 font-ui-number text-ui-xs",
            length < max * 0.8 && "invisible",
            length > max ? "text-ui-error-text" : "text-ui-text-tertiary",
          )}
        >
          {length}/{max}
        </span>
      )}
    </div>
  );
}
