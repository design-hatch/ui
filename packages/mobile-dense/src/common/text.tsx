import { type ComponentPropsWithRef, useContext } from "react";
import {
  Platform,
  Text as RNText,
  TextInput as RNTextInput,
  unstable_TextAncestorContext as InsideText,
} from "react-native";
import { mergeClasses } from "./lib";

/**
 * 组件里的文字都从这里引入。字号固定，不跟随系统的字号设置。
 * 没写字重时用 font-dense-regular，换成自定义字体才不会漏掉；嵌在别的文字里面的不加，跟着外层的字重
 */
export function Text({ className, ...props }: ComponentPropsWithRef<typeof RNText>) {
  const nested = useContext(InsideText);
  return (
    <RNText
      allowFontScaling={false}
      {...props}
      className={nested ? className : mergeClasses("font-dense-regular", className)}
    />
  );
}

export function TextInput({ className, ...props }: ComponentPropsWithRef<typeof RNTextInput>) {
  // iOS 的单行输入框会按行高把文字压到底部，行高设为 0 即不限制
  const singleLineOnIos = Platform.OS === "ios" && !props.multiline;
  return (
    <RNTextInput
      allowFontScaling={false}
      {...props}
      className={mergeClasses("font-dense-regular", className)}
      style={singleLineOnIos ? [props.style, { lineHeight: 0 }] : props.style}
    />
  );
}
