/*
 * 系统的输入框，抹平两个系统的差异。规格见 docs/mobile/behavior.md。
 *
 * 标签、提示文字、出错的样子和描边由组件库定，外面有没有框、点框要不要开始输入也是。
 */

import { type ComponentPropsWithRef, type ComponentRef, useImperativeHandle, useRef } from "react";
import { Platform, TextInput } from "react-native";
import { useAutoFocus } from "./keyboard";

/** 系统的输入框，写在 Input 的 ref 上拿到的就是它 */
export type InputInstance = ComponentRef<typeof TextInput>;

export type InputProps = ComponentPropsWithRef<typeof TextInput> & {
  /** 开始输入时参数是 true，结束时是 false。onFocus、onBlur 照样会调用 */
  onFocusChange?: (focused: boolean) => void;
};

/** 系统的 TextInput，抹平几处系统差异：在浮层里也能自动聚焦，iOS 单行的文字不会被压到底部 */
export function Input({
  ref,
  autoFocus: wantsFocus,
  onFocusChange,
  onFocus,
  onBlur,
  ...props
}: InputProps) {
  const own = useRef<InputInstance>(null);
  useImperativeHandle(ref, () => own.current as InputInstance, []);
  const autoFocus = useAutoFocus(own, wantsFocus);
  // iOS 的单行输入框会按行高把文字压到底部，行高设为 0 即不限制
  const singleLineOnIos = Platform.OS === "ios" && !props.multiline;
  return (
    <TextInput
      {...props}
      ref={own}
      autoFocus={autoFocus}
      onFocus={(event) => {
        onFocusChange?.(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        onFocusChange?.(false);
        onBlur?.(event);
      }}
      style={singleLineOnIos ? [props.style, { lineHeight: 0 }] : props.style}
    />
  );
}
