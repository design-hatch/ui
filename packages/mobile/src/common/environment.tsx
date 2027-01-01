import { createContext, type ReactNode, use } from "react";
import { useColor } from "./lib";

/**
 * 一块内容放在什么上面。里面的组件据此换自己的底色，每个值画成什么样由组件定
 *
 * - `page`：页面色，最外面默认是它
 * - `surface`：白色的面板，例如卡片、弹层
 * - `sunken`：凹陷的底色，例如白色面板上的列表分组
 * - `image`：封面图、地图这类还要看清楚的图
 * - `media`：相机、全屏看图这类占满整屏的画面
 */
export type Surface = "page" | "surface" | "sunken" | "image" | "media";

const SurfaceContext = createContext<Surface>("page");
const PressedContext = createContext(false);
const DisabledContext = createContext(false);

export type EnvironmentProps = {
  /** 这一块的底色换了才传，不传就沿用外面的 */
  surface?: Surface;
  /** 这一块正被按着。不传就沿用外面的 */
  pressed?: boolean;
  /** 这一块禁用了。外面禁用时里面也算禁用，传 false 改不回来 */
  disabled?: boolean;
  /** 这一块里的内容，都能读到上面几项 */
  children: ReactNode;
};

/**
 * 容器把环境告诉里面的内容，里面的组件用下面的 hook 读，自己适应。规则见 docs/mobile/conventions.md 的“放在一起”。
 * 应用自己写的容器用它给出，自己写的内容用下面的 hook 读
 */
export function Environment({ surface, pressed, disabled, children }: EnvironmentProps) {
  const outerSurface = use(SurfaceContext);
  const outerPressed = use(PressedContext);
  const outerDisabled = use(DisabledContext);
  return (
    <SurfaceContext value={surface ?? outerSurface}>
      <DisabledContext value={outerDisabled || disabled === true}>
        <PressedContext value={pressed ?? outerPressed}>{children}</PressedContext>
      </DisabledContext>
    </SurfaceContext>
  );
}

/** 现在放在什么上面，最外面是页面色 */
export function useSurface(): Surface {
  return use(SurfaceContext);
}

/** 所在的行或卡片是不是正被按着 */
export function usePressed(): boolean {
  return use(PressedContext);
}

/**
 * 是不是禁用：自己传了 disabled，或者所在的容器禁用了。带 disabled 参数的控件都这样算，
 * 所以禁用的行、卡片、输入框里的按钮、开关不用再一个个传。应用自己写的内容不带参数调用，只读环境
 */
export function useDisabled(disabled = false): boolean {
  return use(DisabledContext) || disabled;
}

/**
 * 文字和图标的深浅。所在的行、卡片禁用时都变淡
 *
 * - `primary`：主要，最深，例如标题
 * - `secondary`：次要，浅一档，例如说明
 * - `tertiary`：再浅一档，例如时间。被按着时加深一级，不然看不清
 */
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
