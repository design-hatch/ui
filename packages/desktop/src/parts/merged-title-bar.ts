"use client";

import { usePlatform } from "../common/platform.tsx";
import { useWindowState } from "./window-state.ts";

/** macOS 没有标题栏时，圆钮放在侧边栏顶上，窗口最上面一排的空白处都能拖动窗口 */
export const useMergedTitleBar = () => {
  const { titleBar } = useWindowState();
  return usePlatform() === "mac" && !titleBar;
};
