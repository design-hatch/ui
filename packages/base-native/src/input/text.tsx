import type { ComponentPropsWithRef } from "react";
import { Text as RNText } from "react-native";

/**
 * 组件库的文字都从这里来：字号不跟随系统的字号设置。
 * 组件库自己包一层加样式，应用用组件库的那一个
 */
export function Text(props: ComponentPropsWithRef<typeof RNText>) {
  return <RNText allowFontScaling={false} {...props} />;
}
