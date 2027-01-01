/*
 * 验证码的部件：一个输入框，画成几格。规格见 docs/mobile/behavior.md。
 *
 * 整个引进来用：import * as Otp from "@ui/base-native/otp"。格子由组件库画，Input 透明地盖在上面。
 */

import { InputContext, type PartsChildren, renderParts, useInput } from "./internal/input-parts";
import { otpDigits } from "./internal/otp-digits";
import { type TextInputOptions, useTextInput } from "./internal/use-text-input";
import { Input as BaseInput, type InputProps as BaseInputProps } from "./text-input";

export type OtpState = {
  /** 光标在第几格；没在填或者已经填满是 undefined */
  current: number | undefined;
};

export type RootProps = Pick<
  TextInputOptions,
  "value" | "onChangeText" | "autoFocus" | "onFocus" | "onBlur"
> & {
  /** 一共几位 */
  length: number;
  /** 填满时调用一次 */
  onComplete?: (value: string) => void;
  /** 里面放格子和 Input。写成函数时参数是 OtpState，用来画光标 */
  children: PartsChildren<OtpState>;
};

/** 最外面，管文字和焦点，自己不画任何东西 */
export function Root({ value, onChangeText, onComplete, length, children, ...options }: RootProps) {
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
  const current = input.focused && value.length < length ? value.length : undefined;
  return <InputContext value={input}>{renderParts(children, { current })}</InputContext>;
}

export type InputProps = Omit<BaseInputProps, "selection" | "caretHidden">;

/** 真正的输入框，由组件库透明地盖在格子上。光标一直在最后，删除时从最后一格删起 */
export function Input(props: InputProps) {
  const { field } = useInput();
  const end = field.value?.length ?? 0;
  return <BaseInput {...props} selection={{ start: end, end }} caretHidden />;
}
