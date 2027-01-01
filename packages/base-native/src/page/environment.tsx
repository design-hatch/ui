import { createContext, type ReactNode, use } from "react";

/**
 * 一块内容放在什么上面：页面色、白色、凹陷、图片上（封面、地图）、全屏的画面上（相机、看图）。
 * 每个值画成什么样由组件库定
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
  children: ReactNode;
};

/**
 * 容器把环境告诉里面的内容，里面的组件用下面三个 hook 读，自己适应。规格见 docs/mobile/behavior.md。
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
