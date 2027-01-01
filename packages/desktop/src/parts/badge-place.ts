import { createContext } from "react";

/**
 * 徽标放在哪里，只有侧边栏要说：
 * - folded 收成了图标栏，红色的变成图标上的圆点，灰色的不画
 * - solid 在实心品牌色的一项里，灰色的数字换成品牌色的字
 */
export const BadgePlace = createContext<"folded" | "solid" | null>(null);
