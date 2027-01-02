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
  // 自动聚焦要用到输入框，外面不一定传 ref，所以自己留一个，再把同一个输入框交给外面的 ref
  const own = useRef<InputInstance>(null);
  useImperativeHandle(ref, () => own.current as InputInstance, []);

  // Android 的浮层刚出现时弹不出键盘。这时先返回 false，不让系统聚焦，等能弹了再由它来聚焦
  const autoFocus = useAutoFocus(own, wantsFocus);

  // 样式里的行高比文字高时，iOS 的单行输入框会把文字放在这一行的底部，看起来偏下。
  // 下面把行高改成 0，意思是不指定行高，文字就回到中间。多行要靠行高定行距，不改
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
