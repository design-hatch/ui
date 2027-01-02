import { createContext } from "react";
import type { CollectionRow } from "./use-collection.ts";

/** 宫格里的一格。卡片、GridItem 据此知道自己选没选中、是不是正在改名；不在宫格里时是空的 */
export const GridRowContext = createContext<CollectionRow | null>(null);
