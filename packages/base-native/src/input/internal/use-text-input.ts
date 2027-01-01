/*
 * 一个输入框的焦点和点按，几种输入部件的 Root 都用它。
 *
 * 只在基础库里用，不对外。组件库用 text-input、search-field、stepper、otp 里的部件。
 */

import { type ComponentRef, type Ref, useImperativeHandle, useRef, useState } from "react";
import type { PressableProps, TextInput, TextInputProps } from "react-native";
import { useAutoFocus } from "../keyboard";
import { useTouchArea } from "../../press/internal/touch-area";

/** 从外面让它开始输入，例如键盘上点了“下一项” */
export type TextInputHandle = {
  /** 让输入框获得焦点，并弹出键盘 */
  focus: () => void;
};

export type TextInputOptions = {
  /** 使用方拿到的是 TextInputHandle，不是系统的输入框 */
  ref?: Ref<TextInputHandle>;
  /** 输入框里的文字，由使用方保存 */
  value: string;
  /** 文字变了就调用，参数是改完以后的全部文字 */
  onChangeText?: (value: string) => void;
  /** 禁用：不能改，也不能聚焦。默认不禁用 */
  disabled?: boolean;
  /** 只读：能看不能改，也不能聚焦 */
  readOnly?: boolean;
  /** 一出现就开始输入。在浮层里也照样传，Android 上会等窗口能弹键盘了再聚焦 */
  autoFocus?: boolean;
  /** 使用方传的 onFocus、onBlur 交到这里，它记下焦点以后接着调用 */
  onFocus?: TextInputProps["onFocus"];
  /** 结束输入时调用，写法和 onFocus 一样 */
  onBlur?: TextInputProps["onBlur"];
};

export type TextInputState = {
  /** 正在输入 */
  focused: boolean;
  /** 还没填 */
  empty: boolean;
  /** 能填：没有禁用，也不是只读 */
  editable: boolean;
  /** 开始输入，给框里自己的按钮用，例如清除以后接着输入 */
  focus: () => void;
  /** 结束输入，收起键盘 */
  blur: () => void;
  /**
   * Box 展开到包住整个框的 Pressable 上：点框里任何地方都开始输入；
   * 量高度，不到 48 时上下补够点按区域
   */
  box: Pick<PressableProps, "disabled" | "hitSlop" | "onLayout" | "onPress">;
  /** Input 展开到 TextInput 上，写在使用方传来的其余属性后面。不带提示文字、颜色和样式 */
  field: Pick<
    TextInputProps,
    "autoFocus" | "editable" | "value" | "onChangeText" | "onFocus" | "onBlur"
  > & {
    /** 系统输入框的引用，由它用来聚焦和失焦 */
    ref: Ref<ComponentRef<typeof TextInput>>;
  };
};

export function useTextInput({
  ref: outerRef,
  value,
  onChangeText,
  disabled = false,
  readOnly = false,
  autoFocus: wantsFocus,
  onFocus,
  onBlur,
}: TextInputOptions): TextInputState {
  const ref = useRef<ComponentRef<typeof TextInput>>(null);
  const focus = () => ref.current?.focus();
  useImperativeHandle(outerRef, () => ({ focus: () => ref.current?.focus() }), []);
  const autoFocus = useAutoFocus(ref, wantsFocus);
  const { slop, measure } = useTouchArea();
  const [focused, setFocused] = useState(false);
  const empty = value === "";
  const editable = !disabled && !readOnly;

  return {
    focused,
    empty,
    editable,
    focus,
    blur: () => ref.current?.blur(),
    box: {
      disabled: !editable,
      // 左右已经够宽，只补上下
      hitSlop: slop === undefined ? undefined : { top: slop, bottom: slop },
      onLayout: measure,
      onPress: focus,
    },
    field: {
      ref,
      autoFocus,
      editable,
      value,
      onChangeText,
      onFocus: (event) => {
        setFocused(true);
        onFocus?.(event);
      },
      onBlur: (event) => {
        setFocused(false);
        onBlur?.(event);
      },
    },
  };
}
