"use client";

import {
  createContext,
  type MouseEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useSyncExternalStore,
} from "react";
import { WindowContext } from "../parts/window-info.ts";
import { useWindowState } from "../parts/window-state.ts";
import { noDrag } from "./lib.ts";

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

/** 弹层挂在哪里，每个 Portal 都写 container={usePopupContainer()}。不在窗口框里时挂在 body */
export const usePopupContainer = (): RefObject<HTMLElement | null> | undefined =>
  useContext(WindowContext)?.container;

const screenResize = (listener: () => void) => {
  window.addEventListener("resize", listener);
  return () => window.removeEventListener("resize", listener);
};

const same = (width: number) => width;

/**
 * 窗口框有多宽，不是屏幕多宽。在服务器上按设计稿的 1104 算。
 * 只关心跨没跨过某个宽度的传 select，结果变了才重新渲染，例如 useWindowWidth((width) => width < 900)；
 * 结果要能直接比，写成数字、文字或布尔值。select 还要看别的会变的东西时，用 watch 告诉它什么时候重新算
 */
export function useWindowWidth(): number;
export function useWindowWidth<Value extends string | number | boolean>(
  select: (width: number) => Value,
  watch?: (listener: () => void) => () => void,
): Value;
export function useWindowWidth(
  select: (width: number) => string | number | boolean = same,
  watch?: (listener: () => void) => () => void,
) {
  const info = useContext(WindowContext);
  const subscribe = useCallback(
    (listener: () => void) => {
      const stops = [(info?.onResize ?? screenResize)(listener), watch?.(listener)];
      return () => {
        for (const stop of stops) stop?.();
      };
    },
    [info, watch],
  );
  return useSyncExternalStore(
    subscribe,
    () => select(info?.width() ?? window.innerWidth),
    () => select(1104),
  );
}

/**
 * 这个窗口里有没有开着对话框、命令面板。给窗口外面的菜单用，例如 macOS 屏幕顶上的：对话框开着时它照样点得到。
 * useShortcut 自己会让开，不用看这个
 */
export function useDialogOpen(): boolean {
  const container = usePopupContainer();
  const watch = useCallback(
    (listener: () => void) => {
      // 它们都直接挂在窗口框下面，只看这一层
      const observer = new MutationObserver(listener);
      observer.observe(container?.current ?? document.body, { childList: true });
      return () => observer.disconnect();
    },
    [container],
  );
  return useSyncExternalStore(
    watch,
    () => !!(container?.current ?? document.body).querySelector("[data-modal][data-open]"),
    () => false,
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

/**
 * 点到外面时收起来，给自己写的小窗口、浮着的面板用，box 是它最外面的一层。从里面展开的菜单、轻提示画在外面，
 * 点它们不算。切到别的应用也要收的，另外加 useCloseOnBlur
 */
export function useCloseOnPressOutside(
  box: RefObject<Element | null>,
  open: boolean,
  close: () => void,
) {
  const latest = useRef(close);
  useEffect(() => {
    latest.current = close;
  });
  useEffect(() => {
    if (!open) return;
    const onPress = ({ target }: PointerEvent) => {
      // 开着菜单时，这一下是给它的
      if (!(target instanceof Element) || document.querySelector("[data-floating][data-open]"))
        return;
      if (target.closest("[data-toasts]") || box.current?.contains(target)) return;
      latest.current();
    };
    window.addEventListener("pointerdown", onPress, { capture: true });
    return () => window.removeEventListener("pointerdown", onPress, { capture: true });
  }, [box, open]);
}

/** 不能拖的地方都写了 noDrag，双击它们也不算空白处 */
const CONTROLS = `[class~="${noDrag}"]`;

/**
 * 写在能拖动窗口的那一块上，类名另写 dragArea：外壳认的标记，和双击空白处缩放。
 * 真实的外壳里双击由系统管，macOS 还会跟着用户的设置走，这里不接，不然会缩放两次
 */
export function useDragRegion() {
  const { native, resizable, fullScreen, maximized, onMaximizedChange } = useWindowState();
  const onDoubleClick = ({ target, currentTarget }: MouseEvent) => {
    // 从标题栏打开的菜单、对话框里双击，也会传到这里
    if (!(target instanceof Element) || !currentTarget.contains(target)) return;
    if (!target.closest(CONTROLS)) onMaximizedChange?.(!maximized);
  };
  return {
    "data-tauri-drag-region": "deep",
    // Tauri 在这里按下就开始拖窗口，浮层等不到松手。开着浮层时，这一下先用来收它
    onMouseDown: ({ nativeEvent }: MouseEvent) => {
      if (document.querySelector("[data-floating][data-open]")) nativeEvent.stopPropagation();
    },
    onDoubleClick: native || fullScreen || !resizable ? undefined : onDoubleClick,
  };
}
