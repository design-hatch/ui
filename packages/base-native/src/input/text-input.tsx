/*
 * 一个单行或多行输入框的部件：焦点和点按。规格见 docs/mobile/behavior.md。
 *
 * 整个引进来用：import * as Field from "@ui/base-native/text-input"，写成 <Field.Root>、<Field.Box>。
 * 标签、提示文字、出错的样子和描边由组件库定。不需要 Root 管焦点的输入框直接用 TextInput。
 */

import type { ComponentPropsWithRef } from "react";
import { Platform, TextInput as RNTextInput } from "react-native";
import { InputContext, type PartsChildren, renderParts, useInput } from "./internal/input-parts";
import {
  type TextInputOptions,
  type TextInputState,
  useTextInput,
} from "./internal/use-text-input";

export { Box, type BoxProps } from "./internal/input-parts";
export type { TextInputHandle } from "./internal/use-text-input";

export type FieldState = {
  /** 正在输入 */
  focused: boolean;
  /** 还没填 */
  empty: boolean;
};

export type RootProps = TextInputOptions & {
  /** 里面放 Box 和 Input，怎么排都行。要按状态画的写成函数，参数是 FieldState */
  children: PartsChildren<FieldState>;
};

/** 最外面，管文字和焦点，自己不画任何东西 */
export function Root({ children, ...options }: RootProps) {
  const input = useTextInput(options);
  return <InputContext value={input}>{renderParts(children, input)}</InputContext>;
}

export type InputProps = Omit<TextInputProps, keyof TextInputState["field"] | "readOnly">;

/** 输入框。文字、焦点和禁用都写在 Root 上，提示文字、颜色和键盘写在这里 */
export function Input(props: InputProps) {
  const { field } = useInput();
  return <TextInput {...props} {...field} />;
}

export type TextInputProps = ComponentPropsWithRef<typeof RNTextInput>;

/** 组件库的输入框都从这里来，字号不跟随系统的字号设置。写在 Root 里面的用 Input */
export function TextInput(props: TextInputProps) {
  // iOS 的单行输入框会按行高把文字压到底部，行高设为 0 即不限制
  const singleLineOnIos = Platform.OS === "ios" && !props.multiline;
  return (
    <RNTextInput
      allowFontScaling={false}
      {...props}
      style={singleLineOnIos ? [props.style, { lineHeight: 0 }] : props.style}
    />
  );
}
