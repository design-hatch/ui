import { useDisabled, usePressed, useSurface } from "@ui/base-native/environment";
import { useColor } from "./lib";

/**
 * 容器把底色、按下、禁用告诉里面的内容，规则见 docs/mobile/conventions.md 的“放在一起”。
 * 应用自己写的容器用 Environment 给出，自己写的内容用下面的 hook 读
 */
export {
  Environment,
  type EnvironmentProps,
  type Surface,
  useDisabled,
  usePressed,
  useSurface,
} from "@ui/base-native/environment";

/** 文字和图标的深浅：主要、次要、再浅一档 */
export type Tone = "primary" | "secondary" | "tertiary";

/**
 * 这一档深浅现在用哪个颜色变量：所在的容器禁用时都变淡；被按着时底色变深，最浅的一档深一级才看得清。
 * 得到的是变量名，例如 text-secondary
 */
export function useToneToken(tone: Tone): `text-${Tone | "disabled"}` {
  const disabled = useDisabled();
  const pressed = usePressed();
  if (disabled) return "text-disabled";
  return tone === "tertiary" && pressed ? "text-secondary" : `text-${tone}`;
}

/** 这一档深浅现在的色值，给图标这类不能写类名的地方用 */
export function useToneColor(tone: Tone): string {
  return useColor(useToneToken(tone));
}

/**
 * 输入框、筛选标签这类平时是白底带影子的，放在白色上面要换成凹陷底色。
 * 手动传了 sunken 就按传的，不传看环境
 */
export function useSunken(sunken: boolean | undefined): boolean {
  const surface = useSurface();
  return sunken ?? surface === "surface";
}
