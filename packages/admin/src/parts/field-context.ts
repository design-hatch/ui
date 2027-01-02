/* 表单项告诉里面的控件：有没有错误、是不是放在表单项里 */

"use client";

import { createContext, useContext } from "react";

/** 外面的表单项现在有没有错误。没有放在表单项里时是 false */
export const FieldError = createContext(false);

/** 是不是放在表单项里 */
export const InField = createContext(false);

/** 控件自己传了 error 就用自己的，没传就跟着表单项 */
export function useFieldError(error?: boolean): boolean {
  const outer = useContext(FieldError);
  return error ?? outer;
}
