"use client";

import { createContext, type MouseEvent, useContext } from "react";
import { noDrag } from "@/components/ui/lib";
import { usePlatform } from "@/components/ui/platform";

/** 窗口按钮点了做什么，在真实的外壳里接上它的方法 */
export type WindowActions = {
  onClose?: () => void;
  onMinimize?: () => void;
  /** 最大化和还原。macOS 的绿色圆钮、双击标题栏的空白处也走这里 */
  onMaximizedChange?: (maximized: boolean) => void;
  /**
   * 写了 native 时，系统的圆钮在 macOS 上该放在哪，是左上角的位置。侧边栏收窄、关掉、页面放大时会换地方，
   * 每次都告诉外壳，Electron 用 setWindowButtonPosition。页面能放大的，外壳要按放大的倍数换算
   */
  onControlsMove?: (at: { x: number; y: number }) => void;
};

export type WindowState = WindowActions & {
  maximized: boolean;
  fullScreen: boolean;
  /** 能不能改大小 */
  resizable: boolean;
  /** 圆角、影子和 macOS 的圆钮由系统画 */
  native: boolean;
  /** 有没有单独的标题栏 */
  titleBar: boolean;
};

/** 窗口框现在的样子，只给窗口按钮、标题栏、侧边栏和工具栏用，由 WindowFrame 提供 */
export const WindowStateContext = createContext<WindowState>({
  maximized: false,
  fullScreen: false,
  resizable: true,
  native: false,
  titleBar: false,
});

export const useWindowState = () => useContext(WindowStateContext);

/** macOS 没有标题栏时，圆钮放在侧边栏顶上，窗口最上面一排的空白处都能拖动窗口 */
export const useMergedTitleBar = () => {
  const { titleBar } = useWindowState();
  return usePlatform() === "mac" && !titleBar;
};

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
