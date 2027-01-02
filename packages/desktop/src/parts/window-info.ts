import { createContext, type RefObject } from "react";

/** 窗口框给里面的东西用的，由 WindowFrame 提供 */
export type WindowInfo = {
  /** 弹层挂在这里：盖住的只有这个窗口，圆角由它裁 */
  container: RefObject<HTMLElement | null>;
  /** 窗口框的宽度 */
  width: () => number;
  /** 宽度变了告诉谁 */
  onResize: (listener: () => void) => () => void;
};

export const WindowContext = createContext<WindowInfo | null>(null);
