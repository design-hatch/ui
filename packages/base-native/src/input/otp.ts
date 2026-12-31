import type { TextInputProps } from "react-native";
import { otpDigits } from "./internal/otp-digits";
import { type TextInputOptions, type TextInputState, useTextInput } from "./text-input";

export type OtpFieldOptions = Pick<
  TextInputOptions,
  "label" | "value" | "onChangeText" | "helper" | "error" | "autoFocus" | "onFocus" | "onBlur"
> & {
  /** 一共几位 */
  length: number;
  /** 填满时调用一次 */
  onComplete?: (value: string) => void;
};

export type OtpFieldState = {
  /** 光标在第几格；没在填或者已经填满是 undefined */
  current: number | undefined;
  /** 展开到透明地盖在格子上的 TextInput 上，写在使用方传来的其余属性后面 */
  field: TextInputState["field"] & Pick<TextInputProps, "caretHidden" | "selection">;
};

/** 验证码：一个输入框，画成几格。规格见 docs/mobile/behavior.md */
export function useOtpField({
  value,
  onChangeText,
  onComplete,
  length,
  ...options
}: OtpFieldOptions): OtpFieldState {
  const input = useTextInput({
    ...options,
    value,
    onChangeText: (text) => {
      const next = otpDigits(text, length);
      if (next === value) return;
      onChangeText?.(next);
      if (next.length === length) onComplete?.(next);
    },
  });
  return {
    current: input.focused && value.length < length ? value.length : undefined,
    field: {
      ...input.field,
      // 光标一直在最后，删除时从最后一格删起
      selection: { start: value.length, end: value.length },
      caretHidden: true,
    },
  };
}
