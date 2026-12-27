import { createContext, useContext } from "react";

/** 窗口里能开关的一块 */
export type WindowPart = { shown: boolean; toggle: () => void };
export type WindowParts = { sidebar: WindowPart; inspector: WindowPart; statusBar: WindowPart };

const always: WindowPart = { shown: true, toggle: () => {} };

/** 由 AppWindow 提供。菜单、快捷键和工具栏上的按钮开关的是同一份 */
export const WindowPartsContext = createContext<WindowParts>({
  sidebar: always,
  inspector: always,
  statusBar: always,
});

export const useWindowParts = () => useContext(WindowPartsContext);
