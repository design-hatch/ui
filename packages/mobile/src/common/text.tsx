import { Text as BaseText } from "@ui/base-native/text";
import { TextInput as BaseTextInput } from "@ui/base-native/text-input";
import { type ComponentProps, use } from "react";
import { unstable_TextAncestorContext as TextAncestorContext } from "react-native";
import { type Tone, useToneToken } from "./environment";
import { cx } from "./lib";
import { hasFont, withClasses } from "../parts/classes";
import { useCustomRegularFont } from "../parts/theme-variables";

/** 组件里的文字都从这里引入。字号固定在基础库里，这里只加字重 */

/**
 * 项目换了 regular 这一档时，没写字体和字重的文字也要跟着换。
 * 没换时什么都不补：Android 上写明 400 和不写，字的位置会差出不到一个像素。
 * 直接用基础库的输入框部件时，类名先过一遍它
 */
export function useRegular(className: string | undefined) {
  const custom = useCustomRegularFont();
  return custom && !hasFont(className) ? cx("font-ui-regular", className) : className;
}

const TONES = {
  "text-primary": "text-ui-text-primary",
  "text-secondary": "text-ui-text-secondary",
  "text-tertiary": "text-ui-text-tertiary",
  "text-disabled": "text-ui-text-disabled",
} as const;

export type TextProps = ComponentProps<typeof BaseText> & {
  /**
   * 深浅。传了就由它定颜色：放在禁用的行或卡片里自己变淡，行被按着时最浅的一档自己深一级。
   * className 里再写颜色会盖住它。不传就只看 className，不跟环境变
   */
  tone?: Tone;
};

export function Text({ tone, ...props }: TextProps) {
  return tone ? <TonedText tone={tone} {...props} /> : <PlainText {...props} />;
}

function PlainText(props: ComponentProps<typeof BaseText>) {
  // 嵌在另一段文字里的继承外层的字重，写上 regular 会把加粗改回常规
  const nested = use(TextAncestorContext);
  const regular = useRegular(props.className);
  return <BaseText {...props} className={nested ? props.className : regular} />;
}

type TonedTextProps = TextProps & {
  /** 文字的深浅，所在的行或卡片禁用、按下时跟着变 */
  tone: Tone;
};

function TonedText({ tone, className, ...props }: TonedTextProps) {
  const token = useToneToken(tone);
  return (
    <PlainText
      {...props}
      // 外面写了颜色的照外面的，和别的部位一样
      className={withClasses(
        // 只有最浅的一档会在按下时换颜色
        cx(TONES[token], tone === "tertiary" && "transition-colors duration-100"),
        className,
      )}
    />
  );
}

export function TextInput(props: ComponentProps<typeof BaseTextInput>) {
  return <BaseTextInput {...props} className={useRegular(props.className)} />;
}
