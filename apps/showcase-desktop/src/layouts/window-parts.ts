import { createContext, type ReactNode, useContext } from "react";

/** 窗口里能开关的一块 */
export type WindowPart = { shown: boolean; toggle: () => void };
export type WindowParts = {
  sidebar: WindowPart;
  inspector: WindowPart;
  statusBar: WindowPart;
  /** 应用自己的横幅，放在标题行和内容中间，例如新版本已准备好。页面自己有横幅时先让它 */
  notice?: ReactNode;
};

const always: WindowPart = { shown: true, toggle: () => {} };

/** 由 AppWindow 提供。菜单、快捷键和工具栏上的按钮开关的是同一份 */
export const WindowPartsContext = createContext<WindowParts>({
  sidebar: always,
  inspector: always,
  statusBar: always,
});

export const useWindowParts = () => useContext(WindowPartsContext);
