"use client";

import { createContext, useContext } from "react";
import { usePlatform } from "@/components/ui/platform";

/** 窗口按钮点了做什么，在真实的外壳里接上它的方法 */
export type WindowActions = {
  onClose?: () => void;
  onMinimize?: () => void;
  /** 最大化和还原。macOS 的绿色圆钮也走这里 */
  onMaximizedChange?: (maximized: boolean) => void;
};

export type WindowState = WindowActions & {
  maximized: boolean;
  fullScreen: boolean;
  /** 圆角、影子和 macOS 的圆钮由系统画 */
  native: boolean;
  /** 有没有单独的标题栏 */
  titleBar: boolean;
};

/** 窗口框现在的样子，只给窗口按钮、标题栏、侧边栏和工具栏用，由 WindowFrame 提供 */
export const WindowStateContext = createContext<WindowState>({
  maximized: false,
  fullScreen: false,
  native: false,
  titleBar: false,
});

export const useWindowState = () => useContext(WindowStateContext);

/** macOS 没有标题栏时，圆钮放在侧边栏顶上，窗口最上面一排的空白处都能拖动窗口 */
export const useMergedTitleBar = () => {
  const { titleBar } = useWindowState();
  return usePlatform() === "mac" && !titleBar;
};
