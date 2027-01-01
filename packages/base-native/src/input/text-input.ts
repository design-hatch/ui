import { type ComponentRef, type Ref, useImperativeHandle, useRef, useState } from "react";
import type { PressableProps, TextInput, TextInputProps } from "react-native";
import { useAutoFocus } from "./keyboard";
import { isLabelCollapsed } from "./internal/label-state";
import { useTouchArea } from "../press/internal/touch-area";

export { isLabelCollapsed, type LabelState } from "./internal/label-state";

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
  /** 出错的原因。只用来判断 collapsed，显示由组件库写 */
  error?: string;
  /** 禁用：不能改，也不能聚焦。默认不禁用 */
  disabled?: boolean;
  /** 只读：能看不能改，也不能聚焦 */
  readOnly?: boolean;
  /** 提示文字。只用来判断 collapsed，显不显示由组件库写在输入框上 */
  placeholder?: string;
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
  /**
   * 标签可以留在输入的位置上当提示文字：没填，也没在填。出错或禁用又有提示文字时是 false，位置让给提示文字。
   * 只有把标签放在框里的风格用得到，标签固定在框外面的不用管它
   */
  collapsed: boolean;
  /** 开始输入、结束输入，给框里自己的按钮用，例如清除以后接着输入 */
  focus: () => void;
  /** 结束输入，收起键盘 */
  blur: () => void;
  /**
   * 展开到包住整个框的 Pressable 上：点框里任何地方都开始输入；
   * 量高度，不到 48 时上下补够点按区域。要自己写 onLayout 时，hitSlop 也要一起写
   */
  box: Pick<PressableProps, "disabled" | "hitSlop" | "onLayout" | "onPress">;
  /** 展开到 TextInput 上，写在使用方传来的其余属性后面。不带提示文字、颜色和样式 */
  field: Pick<
    TextInputProps,
    "autoFocus" | "editable" | "value" | "onChangeText" | "onFocus" | "onBlur"
  > & {
    /** 系统输入框的引用，由它用来聚焦和失焦 */
    ref: Ref<ComponentRef<typeof TextInput>>;
  };
};

/**
 * 一个单行或多行输入框的焦点和点按。规格见 docs/mobile/behavior.md。
 * 标签放在哪里、描边怎么画、提示文字什么时候显示由组件库定
 */
export function useTextInput({
  ref: outerRef,
  value,
  onChangeText,
  error,
  disabled = false,
  readOnly = false,
  placeholder,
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
    collapsed: isLabelCollapsed({ empty, active: focused, error, disabled, placeholder }),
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
