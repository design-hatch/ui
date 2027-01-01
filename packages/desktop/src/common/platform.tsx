"use client";

import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useRef,
  useSyncExternalStore,
} from "react";

export type Platform = "mac" | "windows";

const PlatformContext = createContext<Platform | null>(null);

/** 要能连着换行的地方。Monaco 这类编辑器接输入的是写了 role 的 <div> */
const MULTILINE =
  "textarea, [contenteditable]:not([contenteditable=false]), [role=textbox][aria-multiline=true]";

/** 按住回车只算第一下。不拦的话按钮会一直触发，刚打开的菜单会马上执行第一项 */
function useEnterOnce() {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Enter" || !event.repeat || event.isComposing) return;
      // Shadow DOM 里的，event.target 是外面那一层
      if ((event.composedPath()[0] as Element).closest?.(MULTILINE)) return;
      event.preventDefault();
      event.stopPropagation();
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, []);
}

export type PlatformProviderProps = {
  platform: Platform;
  children: ReactNode;
};

/**
 * 指定按哪个平台的习惯：按键的写法、按钮的先后。不包时看当前系统。
 * WindowFrame 里已经包了一层
 */
export function PlatformProvider({ platform, children }: PlatformProviderProps) {
  useEnterOnce();
  return <PlatformContext value={platform}>{children}</PlatformContext>;
}

const never = () => () => {};
const detect = (): Platform => (/Mac|iPhone|iPad/.test(navigator.userAgent) ? "mac" : "windows");

/** 现在按哪个平台的习惯。在服务器上先按 Windows 算，到浏览器里再换；Linux 也算 Windows */
export function usePlatform(): Platform {
  const system = useSyncExternalStore(never, detect, (): Platform => "windows");
  return useContext(PlatformContext) ?? system;
}

/** 窗口框给里面的东西用的，由 WindowFrame 提供 */
export type WindowInfo = {
  /** 弹层挂在这里：盖住的只有这个窗口，圆角由它裁 */
  container: RefObject<HTMLElement | null>;
  /** 窗口框的宽度 */
  width: () => number;
  /** 宽度变了告诉谁 */
  onResize: (listener: () => void) => () => void;
};

export const WindowContext = createContext<WindowInfo | null>(null);

/** 弹层挂在哪里，每个 Portal 都写 container={usePopupContainer()}。不在窗口框里时挂在 body */
export const usePopupContainer = (): RefObject<HTMLElement | null> | undefined =>
  useContext(WindowContext)?.container;

const screenResize = (listener: () => void) => {
  window.addEventListener("resize", listener);
  return () => window.removeEventListener("resize", listener);
};

/** 窗口框有多宽，不是屏幕多宽。在服务器上按设计稿的 1104 算 */
export function useWindowWidth(): number {
  const info = useContext(WindowContext);
  return useSyncExternalStore(
    info?.onResize ?? screenResize,
    info?.width ?? (() => window.innerWidth),
    () => 1104,
  );
}

/** 切到别的应用时收起来：菜单、选择框、组合框用。日期、颜色、浮层留着，回来还能接着选 */
export function useCloseOnBlur(open: boolean, close: () => void) {
  const latest = useRef(close);
  useEffect(() => {
    latest.current = close;
  });
  useEffect(() => {
    if (!open) return;
    const onBlur = () => latest.current();
    window.addEventListener("blur", onBlur);
    return () => window.removeEventListener("blur", onBlur);
  }, [open]);
}
