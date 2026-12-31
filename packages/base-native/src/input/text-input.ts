import { type ComponentRef, type Ref, useImperativeHandle, useRef, useState } from "react";
import type { PressableProps, TextInput, TextInputProps, TextProps, ViewProps } from "react-native";
import { useAutoFocus } from "./keyboard";
import { isLabelCollapsed, spokenLabel } from "./internal/label-state";
import { useTouchArea } from "../press/internal/touch-area";

export { isLabelCollapsed, type LabelState, spokenLabel } from "./internal/label-state";

/** 从外面让它开始输入，例如键盘上点了“下一项” */
export type TextInputHandle = { focus: () => void };

export type TextInputOptions = {
  /** 使用方拿到的是 TextInputHandle，不是系统的输入框 */
  ref?: Ref<TextInputHandle>;
  /** 读屏念的名字。画面上显不显示、放在哪里由组件库定 */
  label: string;
  /** 填写的要求，例如“必填”，读屏接在 label 后面念。画面上显不显示、放在哪里由组件库定 */
  requirement?: string;
  value: string;
  onChangeText?: (value: string) => void;
  /** 框下面的说明，读屏当作提示念 */
  helper?: string;
  /** 出错的原因，有它时读屏念它，不念 helper */
  error?: string;
  disabled?: boolean;
  /** 只读：能看不能改，也不能聚焦 */
  readOnly?: boolean;
  /** 提示文字。只用来判断 collapsed，显不显示由组件库写在输入框上 */
  placeholder?: string;
  /** 一出现就开始输入。在浮层里也照样传，Android 上会等窗口能弹键盘了再聚焦 */
  autoFocus?: boolean;
  /** 使用方传的 onFocus、onBlur 交到这里，它记下焦点以后接着调用 */
  onFocus?: TextInputProps["onFocus"];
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
  blur: () => void;
  /**
   * 展开到包住整个框的 Pressable 上：点框里任何地方都开始输入，读屏不把框当成一个元素；
   * 量高度，不到 48 时上下补够点按区域。要自己写 onLayout 时，hitSlop 也要一起写
   */
  box: Pick<PressableProps, "accessible" | "disabled" | "hitSlop" | "onLayout" | "onPress">;
  /** 展开到 TextInput 上，写在使用方传来的其余属性后面。不带提示文字、颜色和样式 */
  field: Pick<
    TextInputProps,
    | "autoFocus"
    | "accessibilityLabel"
    | "accessibilityState"
    | "accessibilityHint"
    | "editable"
    | "value"
    | "onChangeText"
    | "onFocus"
    | "onBlur"
  > & { ref: Ref<ComponentRef<typeof TextInput>> };
  /** 展开到画面上的标签和“必填”这类要求上：读屏不单独念它们，已经在输入框的名字里 */
  label: Pick<TextProps, "accessible" | "importantForAccessibility">;
  /** 展开到框下面那一行（说明或错误）的容器上：文字变了，Android 读屏会念出来 */
  note: Pick<ViewProps, "accessibilityLiveRegion">;
};

/**
 * 一个单行或多行输入框的焦点和读屏。规格见 docs/mobile/behavior.md。
 * 标签放在哪里、描边怎么画、提示文字什么时候显示由组件库定
 */
export function useTextInput({
  ref: outerRef,
  label,
  requirement,
  value,
  onChangeText,
  helper,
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
      accessible: false,
      disabled: !editable,
      // 左右已经够宽，只补上下
      hitSlop: slop === undefined ? undefined : { top: slop, bottom: slop },
      onLayout: measure,
      onPress: focus,
    },
    field: {
      ref,
      autoFocus,
      accessibilityLabel: spokenLabel(label, requirement),
      accessibilityState: { disabled: !editable },
      accessibilityHint: error ?? helper,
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
    label: { accessible: false, importantForAccessibility: "no" },
    note: { accessibilityLiveRegion: "polite" },
  };
}
