"use client";

import { createContext } from "react";

/** 在输入框、选择框里。里面标签的叉不占 Tab，按下时不抢走焦点，键盘怎么移除由那个框负责 */
export const InBox = createContext(false);
