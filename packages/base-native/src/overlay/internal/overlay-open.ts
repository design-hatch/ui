import { createContext } from "react";

/**
 * 所在的浮层现在还开着没有，由 Overlay 提供，只给基础库自己用，不对外。
 * 给的是函数，不是值：离开的时候里面的内容不再更新，要在用到的那一刻现问。不在 Overlay 里面的当作一直开着
 */
export const OverlayOpen = createContext<() => boolean>(() => true);
