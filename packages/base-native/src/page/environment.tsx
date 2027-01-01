import { createContext, type ReactNode, use } from "react";

/**
 * 一块内容放在什么上面。里面的组件据此换自己的底色，每个值画成什么样由组件库定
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
 * 容器把环境告诉里面的内容，里面的组件用下面的 hook 读，自己适应。规格见 docs/mobile/behavior.md。
 * 应用自己写的容器也可以用它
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

/** 所在的容器是不是禁用了 */
export function useDisabled(): boolean {
  return use(DisabledContext);
}
