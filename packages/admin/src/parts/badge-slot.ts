import { createContext } from "react";

/**
 * 徽标放在哪里。small 是 24 的头像和图标按钮，放不下字：
 * 有数字或字的变成圆点，灰色的不画，读屏照样念原来的字
 */
export const BadgeSlot = createContext<"small" | null>(null);
