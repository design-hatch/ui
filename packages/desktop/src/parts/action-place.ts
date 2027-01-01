"use client";

import { createContext } from "react";

/** 在 ActionRow 的哪个位置。第三种选择在 macOS 上是红的，DialogClose 读它 */
export const ActionPlace = createContext<"other" | null>(null);
