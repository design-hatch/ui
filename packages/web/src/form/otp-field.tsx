"use client";

import { OTPField } from "@base-ui/react/otp-field";
import { type Ref, type SyntheticEvent, useImperativeHandle, useLayoutEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { FieldFrame, type FieldClassNames, type FieldTexts } from "../parts/field-frame.tsx";
import { fieldBox } from "../parts/field-box.ts";
import { mergeClasses } from "../common/lib.ts";
import { useFieldValue } from "@ui/base-web/field-value";

export type OtpFieldProps = Omit<FieldTexts, "label"> & {
  /** 默认不显示，只给读屏念：上面的大标题已经写着要填什么。要显示就传 hideLabel={false} */
  label?: string;
  /** 只含数字 */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** 填满时触发，粘贴、自动填入新的一串也会触发。填满以后只改一位不触发，所以页面上还要有提交按钮 */
  onComplete?: (value: string) => void;
  /** 填满时提交所在的 <form>。表单里还有别的要填时关掉 */
  autoSubmit?: boolean;
  /** 几位 */
  length?: number;
  disabled?: boolean;
  /** 正在验证时先不让改，样子不变，焦点也还在 */
  readOnly?: boolean;
  required?: boolean;
  autoFocus?: boolean;
  name?: string;
  /** focus() 停到该填的那一格，例如验证失败、清空以后 */
  ref?: Ref<{ focus: () => void }>;
  /** box 是每一格 */
  classNames?: Omit<FieldClassNames, "input">;
};

const onlyDigits = (text: string, length: number) => text.replace(/\D/g, "").slice(0, length);

/**
 * 验证码 OtpField：输完一格自动跳到下一格，可以粘贴整串，手机上能自动填短信里的验证码。
 * 多久能重新发送、正在验证，都写在 description 里
 */
export function OtpField({
  label = "验证码",
  hideLabel = true,
  description,
  error,
  value,
  defaultValue = "",
  onValueChange,
  onComplete,
  autoSubmit = true,
  length = 6,
  disabled,
  readOnly,
  required,
  autoFocus = false,
  name,
  className,
  classNames,
  ref,
}: OtpFieldProps) {
  const root = useRef<HTMLDivElement>(null);
  const last = useRef<HTMLInputElement>(null);
  const [digits, setDigits] = useFieldValue(value, defaultValue, last);
  // 前面还有空格时，Base UI 会把焦点从最后一格带到该填的那格
  const focus = () => last.current?.focus();
  useImperativeHandle(ref, () => ({ focus }), []);

  const change = (next: string) => {
    setDigits(next);
    onValueChange?.(next);
  };
  const complete = (next: string) => {
    onComplete?.(next);
    if (autoSubmit) last.current?.form?.requestSubmit();
  };
  // 脚本接上之前，访客可能已经填了。那时还不会自动跳格，几位数字可能都在第一格里
  useLayoutEffect(() => {
    const cells = [...(root.current?.querySelectorAll("input") ?? [])];
    const typed = onlyDigits(cells.map((cell) => cell.value).join(""), length);
    if (typed !== onlyDigits(digits, length)) change(typed);
  }, []);

  // 一次来了一整串，就从头换掉，不管焦点在哪格。Base UI 会从那格往后填，和前面已有的数字拼在一起
  const takeAll = (text: string, event: SyntheticEvent & { preventBaseUIHandler: () => void }) => {
    const code = onlyDigits(text, length);
    if (readOnly || code.length < length) return;
    event.preventDefault();
    event.preventBaseUIHandler();
    // 先让页面上的格子换好，再移焦点、提交
    if (code !== digits) flushSync(() => change(code));
    focus();
    complete(code);
  };
  return (
    <FieldFrame
      label={label}
      hideLabel={hideLabel}
      description={description}
      error={error}
      disabled={disabled}
      className={className}
      classNames={classNames}
    >
      <OTPField.Root
        ref={root}
        value={digits}
        onValueChange={(next, { reason }) => {
          change(next);
          // 已经填满时，浏览器再往看不见的输入框里填一串新的，Base UI 不算填完
          const swapped = [...next].filter((digit, index) => digit !== digits[index]).length > 1;
          if (digits.length < length || next.length < length || !swapped) return;
          // 等新的数字写进表单再提交
          if (reason !== "input-paste") setTimeout(() => complete(next));
        }}
        onValueComplete={(next) => onComplete?.(next)}
        autoSubmit={autoSubmit}
        length={length}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        name={name}
        className="relative flex gap-2"
      >
        {Array.from({ length }, (_, index) => (
          <OTPField.Input
            key={index}
            ref={index === length - 1 ? last : undefined}
            onPaste={(event) => takeAll(event.clipboardData.getData("text/plain"), event)}
            // 手机键盘上点剪贴板里的内容、系统自动填入，不会触发粘贴
            onChange={(event) => {
              if ((event.nativeEvent as InputEvent).isComposing) return;
              takeAll(event.currentTarget.value, event);
            }}
            // 已经填了几位的，接着往后填
            autoFocus={autoFocus && index === Math.min(digits.length, length - 1)}
            aria-label={index === 0 ? undefined : `第 ${index + 1} 位，共 ${length} 位`}
            className={mergeClasses(
              "h-ui-control-xl min-w-0 flex-1 rounded-ui-xl text-center font-ui-number text-ui-3xl leading-ui-tight font-ui-semibold caret-ui-border-focus",
              fieldBox({ error: Boolean(error), disabled, focus: "self" }),
              classNames?.box,
            )}
          />
        ))}
      </OTPField.Root>
    </FieldFrame>
  );
}
