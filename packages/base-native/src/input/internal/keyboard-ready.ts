/*
 * 输入框所在的窗口现在能不能弹出键盘。
 *
 * 浮层是一个单独的窗口，在 Android 上刚出现时还弹不出键盘。Overlay 把这个状态传给里面的输入框，
 * useAutoFocus（在 keyboard.ts）等到能弹了再聚焦。
 *
 * 只在基础库里用，不对外。组件要一出现就开始输入，直接用 useAutoFocus。
 */

import { createContext } from "react";

/** 默认是 true：直接写在页面里的输入框随时能弹键盘，只有浮层会传别的值 */
export const KeyboardReady = createContext(true);
