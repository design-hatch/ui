import { createContext } from "react";

/**
 * 徽标放在哪里，地方特别的才说：
 * - folded 侧边栏收成了图标栏，红色的变成图标上的圆点，灰色的不画
 * - solid 在侧边栏实心品牌色的一项里，灰色的数字换成品牌色的字
 * - small 在 24 的头像、图标按钮上，放不下字：红色的变成圆点，灰色的不画，读屏照样念原来的字
 */
export const BadgeSlot = createContext<"folded" | "solid" | "small" | null>(null);
