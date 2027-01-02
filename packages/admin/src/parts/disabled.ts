/* 禁用从外面传到里面：表单项、输入框、卡片、列表行禁用了，里面能操作的都跟着禁用 */

"use client";

import { createContext, useContext } from "react";

/** 外面是不是禁用了。提供的时候写 useDisabled 算好的值，外面已经禁用的里面不会又变回能用 */
export const Disabled = createContext(false);

/** 外面禁用了，里面能操作的都禁用；外面没有禁用时看自己的 */
export function useDisabled(disabled = false): boolean {
  return useContext(Disabled) || disabled;
}
