/*
 * 输入框，和包住它的那个框。规格见 docs/mobile/behavior.md。
 *
 * 标签、提示文字、出错的样子和描边由组件库定。框里还有别的东西时才要 InputBox，输入框单独也能用。
 */

import {
  type ComponentPropsWithRef,
  type ComponentRef,
  createContext,
  type RefObject,
  use,
  useImperativeHandle,
  useRef,
} from "react";
import { Platform, Pressable, type PressableProps, TextInput } from "react-native";
import { useTouchArea } from "../press/internal/touch-area";
import { useAutoFocus } from "./keyboard";

/** 系统的输入框，写在 Input 的 ref 上拿到的就是它 */
export type InputInstance = ComponentRef<typeof TextInput>;

/** 框里现在能输入的那个输入框，由 InputBox 提供。不在框里时是 null */
const InputBoxContext = createContext<RefObject<InputInstance | null> | null>(null);

export type InputProps = ComponentPropsWithRef<typeof TextInput> & {
  /** 开始输入时参数是 true，结束时是 false。onFocus、onBlur 照样会调用 */
  onFocusChange?: (focused: boolean) => void;
};

/** 系统的 TextInput，抹平几处系统差异：字号不跟随系统，在浮层里也能自动聚焦，iOS 单行的文字不会被压到底部 */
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
  const editable = props.editable ?? !props.readOnly;
  // 不能填的时候不交给框，点框就没有反应
  useImperativeHandle<InputInstance | null, InputInstance | null>(
    use(InputBoxContext),
    () => (editable ? own.current : null),
    [editable],
  );
  // iOS 的单行输入框会按行高把文字压到底部，行高设为 0 即不限制
  const singleLineOnIos = Platform.OS === "ios" && !props.multiline;
  return (
    <TextInput
      allowFontScaling={false}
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

export type InputBoxProps = Omit<PressableProps, "hitSlop" | "onLayout" | "onPress">;

/** 包住输入框的那个框，点里面任何地方都让里面的 Input 开始输入。只放一个 Input */
export function InputBox(props: InputBoxProps) {
  const input = useRef<InputInstance>(null);
  const { slop, measure } = useTouchArea();
  return (
    <InputBoxContext value={input}>
      <Pressable
        {...props}
        // 左右已经够宽，只补上下
        hitSlop={slop === undefined ? undefined : { top: slop, bottom: slop }}
        onLayout={measure}
        onPress={() => input.current?.focus()}
      />
    </InputBoxContext>
  );
}
