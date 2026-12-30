import { type ComponentPropsWithRef, type ComponentType, use } from "react";
import {
  Platform,
  Text as RNText,
  TextInput as RNTextInput,
  unstable_TextAncestorContext as TextAncestorContext,
} from "react-native";
import { cx } from "./lib";
import { hasFont } from "../parts/classes";
import { useCustomRegularFont } from "../parts/theme-variables";

/** 组件里的文字都从这里引入。字号固定，不跟随系统的字号设置 */

type TextProps = ComponentPropsWithRef<typeof RNText>;
type TextInputProps = ComponentPropsWithRef<typeof RNTextInput>;

export type TextComponents = {
  /** 代替系统 Text 的组件。收到的属性原样传给里面的 Text，包括 className 和 ref */
  Text?: ComponentType<TextProps>;
  /** 代替系统 TextInput 的组件。ref 要传到里面的 TextInput 上，不然聚焦和清空会失效 */
  TextInput?: ComponentType<TextInputProps>;
};

let registered: TextComponents = {};

/**
 * 项目有自己的 Text、TextInput 时，在应用启动时（第一次渲染之前）登记一次，组件里的文字就交给它们。
 * 只传一个时另一个还用系统的，传 null 换回默认的
 */
export function setTextComponents(components: TextComponents | null): void {
  registered = components ?? {};
}

/**
 * 项目换了 regular 这一档时，没写字体和字重的文字也要跟着换。
 * 没换时什么都不补：Android 上写明 400 和不写，字的位置会差出不到一个像素
 */
function useRegular(className: string | undefined) {
  const custom = useCustomRegularFont();
  return custom && !hasFont(className) ? cx("font-soft-regular", className) : className;
}

export function Text(props: TextProps) {
  // 嵌在另一段文字里的继承外层的字重，写上 regular 会把加粗改回常规
  const nested = use(TextAncestorContext);
  const regular = useRegular(props.className);
  const Component: ComponentType<TextProps> = registered.Text ?? RNText;
  return (
    <Component allowFontScaling={false} {...props} className={nested ? props.className : regular} />
  );
}

export function TextInput(props: TextInputProps) {
  const className = useRegular(props.className);
  const Component: ComponentType<TextInputProps> = registered.TextInput ?? RNTextInput;
  // iOS 的单行输入框会按行高把文字压到底部，行高设为 0 即不限制
  const singleLineOnIos = Platform.OS === "ios" && !props.multiline;
  return (
    <Component
      allowFontScaling={false}
      {...props}
      className={className}
      style={singleLineOnIos ? [props.style, { lineHeight: 0 }] : props.style}
    />
  );
}
