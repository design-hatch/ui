"use client";

import {
  type ReactNode,
  type Ref,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { cx, dragArea, mergeClasses } from "../common/lib.ts";
import { useFilesGuard } from "../parts/drop-zones.ts";
import { WindowContext, type WindowInfo } from "../parts/window-info.ts";
import { type WindowActions, WindowStateContext } from "../parts/window-state.ts";
import {
  type Platform,
  PlatformProvider,
  useDragRegion,
  usePlatform,
} from "../common/platform.tsx";

export type WindowFrameProps = WindowActions & {
  /** 按哪个平台画，里面的组件都跟着它。不传时看当前系统 */
  platform?: Platform;
  /** 放 TitleBar。macOS 有侧边栏时不传，圆钮在侧边栏顶上；侧边栏关掉以后再传 */
  titleBar?: ReactNode;
  /** 单独占一行的菜单栏，在标题栏下面。macOS 的菜单在屏幕顶部，不显示这一行 */
  menuBar?: ReactNode;
  /** 有没有焦点。不传时自己看；页面里嵌了 iframe、webview 的，由外壳告诉它 */
  active?: boolean;
  maximized?: boolean;
  fullScreen?: boolean;
  /**
   * 大小固定的窗口传 false，例如登录、更新、关于、偏好设置：
   * macOS 的绿色圆钮变灰、点不动，Windows 没有最大化按钮，双击标题栏也不缩放
   */
  resizable?: boolean;
  /** 装在真实的外壳里：不画圆角、描边和影子，macOS 的圆钮只留空位 */
  native?: boolean;
  /** 只用来定大小，例如 h-172 w-276。不传时铺满外面的框 */
  className?: string;
  ref?: Ref<HTMLDivElement>;
  /** 几张卡片，横着排，之间和四周都留 12 */
  children: ReactNode;
};

const watchFocus = (listener: () => void) => {
  window.addEventListener("focus", listener);
  window.addEventListener("blur", listener);
  return () => {
    window.removeEventListener("focus", listener);
    window.removeEventListener("blur", listener);
  };
};
// 焦点进到页面里的 iframe 时也会收到 blur，这时窗口其实还有焦点，所以不看事件，直接问
const hasFocus = () => document.hasFocus();

/** 窗口框有多宽，弹层挂在哪里。宽度只告诉要用它的组件，窗口框自己不重画 */
function useWindowInfo() {
  const root = useRef<HTMLDivElement>(null);
  const [{ info, measure }] = useState(() => {
    // 第一次画的时候还量不到，真实的窗口里窗口框和它一样宽
    let width: number | undefined;
    const listeners = new Set<() => void>();
    const info: WindowInfo = {
      container: root,
      width: () => width ?? window.innerWidth,
      onResize: (listener) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
    };
    const measure = (next: number) => {
      // 藏起来时量到的是 0，不算变窄
      if (!next || next === width) return;
      width = next;
      for (const listener of listeners) listener();
    };
    return { info, measure };
  });
  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;
    measure(element.offsetWidth);
    const observer = new ResizeObserver(() => measure(element.offsetWidth));
    observer.observe(element);
    return () => observer.disconnect();
  }, [measure]);
  return { root, info };
}

/** 没有标题栏时，窗口最上面的留白也能拖动 */
const TopEdge = () => (
  <div {...useDragRegion()} className={cx("absolute inset-x-0 top-0 h-3", dragArea)} />
);

/**
 * 窗口框架 WindowFrame：最外面的一层。告诉里面的组件现在是哪个平台、窗口有没有焦点、弹层挂在哪里。
 * 内容分成几张白卡直接放在窗口底色上；真实的外壳里圆角和影子由系统画，传 native
 */
export function WindowFrame({
  platform: own,
  titleBar,
  menuBar,
  active,
  maximized = false,
  fullScreen = false,
  resizable = true,
  native = false,
  onClose,
  onMinimize,
  onMaximizedChange,
  onControlsMove,
  className,
  ref,
  children,
}: WindowFrameProps) {
  const { root, info } = useWindowInfo();
  useFilesGuard();
  useImperativeHandle(ref, () => root.current as HTMLDivElement, [root]);
  const outer = usePlatform();
  const platform = own ?? outer;
  const mac = platform === "mac";
  const focused = useSyncExternalStore(watchFocus, hasFocus, () => true);
  const separate = !!titleBar;
  const state = useMemo(
    () => ({
      maximized,
      fullScreen,
      resizable,
      native,
      titleBar: separate,
      onClose,
      onMinimize,
      onMaximizedChange,
      onControlsMove,
    }),
    [
      maximized,
      fullScreen,
      resizable,
      native,
      separate,
      onClose,
      onMinimize,
      onMaximizedChange,
      onControlsMove,
    ],
  );
  const bare = native || maximized || fullScreen;
  const menu = !mac && menuBar;

  return (
    <PlatformProvider platform={platform}>
      <WindowContext value={info}>
        <WindowStateContext value={state}>
          <div
            ref={root}
            data-window=""
            data-platform={platform}
            data-window-inactive={(active ?? focused) ? undefined : ""}
            className={mergeClasses(
              // 裁剪用 clip：hidden 会被里面的焦点带着滚动，整个窗口的内容就错位了
              "@container/window relative isolate flex size-full flex-col overflow-clip bg-ui-bg-page ground-ui-page text-ui-text-primary",
              !bare &&
                cx(
                  "shadow-ui-lg outline -outline-offset-1 outline-ui-border-default",
                  mac ? "rounded-ui-xl" : "rounded-ui-md",
                ),
              className,
            )}
          >
            {!separate && <TopEdge />}
            {titleBar}
            {menu && <div className="shrink-0 px-3 pb-2">{menu}</div>}
            <div
              className={cx("flex min-h-0 flex-1 gap-3 px-3 pb-3", !separate && !menu && "pt-3")}
            >
              {children}
            </div>
          </div>
        </WindowStateContext>
      </WindowContext>
    </PlatformProvider>
  );
}
