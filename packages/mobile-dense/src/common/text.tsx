import { Text as BaseText, TextInput as BaseTextInput } from "@ui/base-native/text";
import { type ComponentProps, useContext } from "react";
import { unstable_TextAncestorContext as InsideText } from "react-native";
import { mergeClasses } from "./lib";

/**
 * 组件里的文字都从这里引入。字号固定、换成应用自己登记的组件，都在基础库里，这里只加字重。
 * 没写字重时用 font-dense-regular，换成自定义字体才不会漏掉；嵌在别的文字里面的不加，跟着外层的字重
 */
export function Text({ className, ...props }: ComponentProps<typeof BaseText>) {
  const nested = useContext(InsideText);
  return (
    <BaseText
      {...props}
      className={nested ? className : mergeClasses("font-dense-regular", className)}
    />
  );
}

export function TextInput({ className, ...props }: ComponentProps<typeof BaseTextInput>) {
  return <BaseTextInput {...props} className={mergeClasses("font-dense-regular", className)} />;
}
