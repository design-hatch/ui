import { Text as BaseText, TextInput as BaseTextInput } from "@ui/base-native/text";
import { type ComponentProps, use } from "react";
import { unstable_TextAncestorContext as TextAncestorContext } from "react-native";
import { cx } from "./lib";
import { hasFont } from "../parts/classes";
import { useCustomRegularFont } from "../parts/theme-variables";

/** 组件里的文字都从这里引入。字号固定、换成应用自己登记的组件，都在基础库里，这里只加字重 */

/**
 * 项目换了 regular 这一档时，没写字体和字重的文字也要跟着换。
 * 没换时什么都不补：Android 上写明 400 和不写，字的位置会差出不到一个像素
 */
function useRegular(className: string | undefined) {
  const custom = useCustomRegularFont();
  return custom && !hasFont(className) ? cx("font-soft-regular", className) : className;
}

export function Text(props: ComponentProps<typeof BaseText>) {
  // 嵌在另一段文字里的继承外层的字重，写上 regular 会把加粗改回常规
  const nested = use(TextAncestorContext);
  const regular = useRegular(props.className);
  return <BaseText {...props} className={nested ? props.className : regular} />;
}

export function TextInput(props: ComponentProps<typeof BaseTextInput>) {
  return <BaseTextInput {...props} className={useRegular(props.className)} />;
}
