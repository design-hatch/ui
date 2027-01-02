"use client";

import { createContext } from "react";

/** 展开的菜单和谁对齐：page 和页面内容一样宽，item 跟着这一项 */
export type MenuAlign = "page" | "item";

/** 菜单放进 HeaderNavItem 后，自己告诉它怎么对齐 */
export const MenuAlignContext = createContext<(align: MenuAlign) => void>(() => {});
