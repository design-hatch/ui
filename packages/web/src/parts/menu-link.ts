"use client";

import { createContext, type ElementType, type ReactElement } from "react";

/**
 * 在顶部导航展开的菜单里，链接外面还要包一层：点了收起菜单，方向键能走到，焦点离开时也收起。
 * NavLink 自己读它，所以菜单里放卡片、按钮、链接都不用另外写
 */
export const MenuLinkContext = createContext<ElementType<{ render: ReactElement }> | undefined>(
  undefined,
);
