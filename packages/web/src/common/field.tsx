"use client";

import { FieldFrame, type FieldFrameProps } from "../parts/field-frame.tsx";

export type FieldProps = Omit<FieldFrameProps, "onLabelClick" | "labelId" | "messageId">;

/**
 * 表单项 Field：标题在上，内容在中间，说明和错误在下。应用自己拼表单项时用，样子和组件库的输入框一致。
 * 里面放 Base UI 的控件或者 DropZone：点标题等于点它，读屏会念标题、说明和错误。disabled 时里面的控件、按钮和链接一起禁用。
 * 只要一个输入框时用 TextField 这些，它们自己带着
 */
export function Field({ children, ...rest }: FieldProps) {
  return (
    <FieldFrame {...rest}>
      <fieldset role="presentation" disabled={rest.disabled} className="contents">
        {children}
      </fieldset>
    </FieldFrame>
  );
}
