"use client";

import { createContext } from "react";

/**
 * 搜索框收在看不见的地方时，例如侧边栏收成了图标栏，它的快捷键改做什么：
 * onSearch 把它露出来，不传就不接这个键。没有收着时是 null
 */
export const FoldedSearch = createContext<{ onSearch?: () => void } | null>(null);
