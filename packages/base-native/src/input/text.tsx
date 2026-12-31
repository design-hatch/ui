import type { ComponentPropsWithRef, ComponentType } from "react";
import { Platform, Text as RNText, TextInput as RNTextInput } from "react-native";

type TextProps = ComponentPropsWithRef<typeof RNText>;
type TextInputProps = ComponentPropsWithRef<typeof RNTextInput>;

export type TextComponents = {
  /** 代替系统 Text 的组件。收到的属性要原样传给里面的 Text，包括 ref 和样式 */
  Text?: ComponentType<TextProps>;
  /** 代替系统 TextInput 的组件。ref 要传到里面的 TextInput 上，不然聚焦和清空会失效 */
  TextInput?: ComponentType<TextInputProps>;
};

let registered: TextComponents = {};

/**
 * 应用有自己的 Text、TextInput 时，启动时（第一次渲染之前）登记一次，几套组件库里的文字和输入框都交给它们。
 * 只传一个时另一个还用系统的，传 null 换回默认的
 */
export function setTextComponents(components: TextComponents | null): void {
  registered = components ?? {};
}

/**
 * 组件库的文字都从这里来：用登记的组件，字号不跟随系统的字号设置。
 * 组件库自己包一层加样式，应用用组件库的那一个
 */
export function Text(props: TextProps) {
  const Component: ComponentType<TextProps> = registered.Text ?? RNText;
  return <Component allowFontScaling={false} {...props} />;
}

/** 组件库的输入框都从这里来，和 Text 一样 */
export function TextInput(props: TextInputProps) {
  const Component: ComponentType<TextInputProps> = registered.TextInput ?? RNTextInput;
  // iOS 的单行输入框会按行高把文字压到底部，行高设为 0 即不限制
  const singleLineOnIos = Platform.OS === "ios" && !props.multiline;
  return (
    <Component
      allowFontScaling={false}
      {...props}
      style={singleLineOnIos ? [props.style, { lineHeight: 0 }] : props.style}
    />
  );
}
