"use client";

import { createContext, useContext } from "react";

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
