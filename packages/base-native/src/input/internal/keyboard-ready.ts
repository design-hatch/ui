import { createContext } from "react";

// 只在基础库里用，不对外：要一出现就开始输入，用 keyboard.ts 的 useAutoFocus。

/** 所在的窗口能不能弹键盘了。只有浮层是单独的窗口，由 Overlay 传；写在页面里的一直能 */
export const KeyboardReady = createContext(true);
